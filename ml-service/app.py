"""
KrishiMitra Python ML Microservice (FastAPI + Scikit-learn)
Provides:
1. /health - Service and model status
2. /recommend-crop - Random Forest crop recommendation (Top 5)
3. /predict-price - Random Forest Regression mandi price forecasting (7/15/30 days)
"""

from __future__ import annotations

import json
from datetime import datetime, timedelta
from pathlib import Path
from typing import List, Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"

app = FastAPI(
    title="KrishiMitra ML Service",
    description="AI/ML service for Crop Recommendation & Mandi Price Forecasting",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

crop_model = None
crop_metadata: dict = {}
price_meta: dict = {}


def load_artifacts():
    global crop_model, crop_metadata, price_meta
    model_path = MODELS_DIR / "crop_recommender.joblib"
    meta_path = MODELS_DIR / "crop_metadata.json"
    price_meta_path = MODELS_DIR / "price_model_meta.json"

    if model_path.exists() and meta_path.exists():
        crop_model = joblib.load(model_path)
        with open(meta_path, "r", encoding="utf-8") as f:
            crop_metadata = json.load(f)
    if price_meta_path.exists():
        with open(price_meta_path, "r", encoding="utf-8") as f:
            price_meta = json.load(f)


load_artifacts()


class CropRecommendationRequest(BaseModel):
    state: str = Field(..., min_length=2)
    district: str = Field(..., min_length=2)
    soil_type: str = Field(..., min_length=2)
    season: str = Field(..., min_length=2)
    land_area: float = Field(..., gt=0, le=5000)
    ph: float = Field(..., ge=3.0, le=10.5)
    nitrogen: float = Field(..., ge=0, le=500)
    phosphorus: float = Field(..., ge=0, le=500)
    potassium: float = Field(..., ge=0, le=500)
    rainfall: float = Field(..., ge=0, le=5000)
    temperature: float = Field(..., ge=-5, le=55)


class HistoricalPricePoint(BaseModel):
    date: str
    modal_price: float = Field(..., gt=0)


class PricePredictionRequest(BaseModel):
    crop_name: str = Field(..., min_length=1)
    state: str = Field(..., min_length=1)
    district: Optional[str] = ""
    mandi_name: Optional[str] = ""
    current_price: float = Field(..., gt=0)
    historical_prices: List[HistoricalPricePoint] = Field(default_factory=list)


def build_crop_reasons(crop_name: str, req: CropRecommendationRequest, profile: dict) -> List[str]:
    reasons = []
    if req.soil_type in profile.get("soils", []):
        reasons.append(f"{req.soil_type} soil matches {crop_name}'s preferred root & drainage profile.")
    else:
        reasons.append(f"Adaptable to {req.soil_type} soil with proper field preparation.")

    if req.season in profile.get("seasons", []):
        reasons.append(f"Well-suited for the {req.season} cropping window.")

    ph_min, ph_max = profile.get("ph", (5.5, 7.5))
    if ph_min <= req.ph <= ph_max:
        reasons.append(f"Your soil pH ({req.ph:.1f}) falls inside the optimal {ph_min}–{ph_max} range.")
    else:
        reasons.append(f"Manageable pH ({req.ph:.1f}); optimal range is {ph_min}–{ph_max}.")

    t_min, t_max = profile.get("temp", (15, 35))
    r_min, r_max = profile.get("rainfall", (40, 200))
    if t_min <= req.temperature <= t_max and r_min <= req.rainfall <= r_max:
        reasons.append(
            f"Temperature ({req.temperature:.1f}°C) and rainfall ({req.rainfall:.0f} mm) align well."
        )
    elif t_min <= req.temperature <= t_max:
        reasons.append(f"Temperature ({req.temperature:.1f}°C) is favorable; monitor irrigation for rainfall ({req.rainfall:.0f} mm).")

    n_min, n_max = profile.get("n", (20, 120))
    if n_min <= req.nitrogen <= n_max:
        reasons.append(f"Nitrogen level ({req.nitrogen:.0f} kg/ha) supports healthy vegetative growth.")
    return reasons[:3]


@app.get("/health")
def health():
    return {
        "status": "ok",
        "crop_model_loaded": crop_model is not None,
        "crop_model_metrics": {
            "model_name": crop_metadata.get("model_name"),
            "dataset_rows": crop_metadata.get("dataset_rows"),
            "holdout_accuracy": crop_metadata.get("holdout_accuracy"),
            "holdout_macro_f1": crop_metadata.get("holdout_macro_f1"),
        } if crop_metadata else None,
        "price_model_benchmark": price_meta or None,
    }


@app.post("/recommend-crop")
def recommend_crop(req: CropRecommendationRequest):
    if crop_model is None or not crop_metadata:
        raise HTTPException(status_code=503, detail="Crop recommendation model is not loaded. Run training script first.")

    region = crop_metadata.get("state_to_region", {}).get(req.state, "Central")
    input_df = pd.DataFrame([{
        "nitrogen": req.nitrogen,
        "phosphorus": req.phosphorus,
        "potassium": req.potassium,
        "ph": req.ph,
        "temperature": req.temperature,
        "rainfall": req.rainfall,
        "soil_type": req.soil_type,
        "season": req.season,
        "region": region,
    }])

    probs = crop_model.predict_proba(input_df)[0]
    classes = crop_metadata["classes"]
    profiles = crop_metadata["crop_profiles"]

    ranked = sorted(zip(classes, probs), key=lambda x: x[1], reverse=True)

    # Boost slight seasonal/soil consistency scores cleanly while preserving RF probability ranking
    top_recommendations = []
    max_prob = max(probs) if len(probs) else 1.0
    for crop_name, prob in ranked[:5]:
        prof = profiles.get(crop_name, {})
        # Scale relative suitability to a clear 0-100 score
        relative_score = round(min(98.0, max(35.0, (prob / max(max_prob, 1e-6)) * 68.0 + prob * 30.0)), 1)
        seasons = prof.get("seasons", [req.season])
        expected_season = req.season if req.season in seasons else seasons[0]

        top_recommendations.append({
            "crop_name": crop_name,
            "suitability_score": relative_score,
            "raw_probability": round(float(prob), 4),
            "expected_season": expected_season,
            "all_suitable_seasons": seasons,
            "estimated_duration": prof.get("duration", "100–130 days"),
            "water_requirement": prof.get("water_req", "Medium"),
            "estimated_yield": prof.get("yield_qtl_per_acre", "Estimated locally"),
            "reasons": build_crop_reasons(crop_name, req, prof),
            "summary": prof.get("summary", ""),
        })

    return {
        "status": "success",
        "model_info": {
            "model_name": crop_metadata.get("model_name", "RandomForestClassifier"),
            "holdout_accuracy": crop_metadata.get("holdout_accuracy"),
            "holdout_macro_f1": crop_metadata.get("holdout_macro_f1"),
            "is_estimate": True,
        },
        "region_mapped": region,
        "recommendations": top_recommendations,
        "disclaimer": (
            "Crop recommendations and yield figures are ML-generated estimates based on generalized "
            "agronomic datasets. Consult your local Krishi Vigyan Kendra (KVK) or agronomist before sowing."
        ),
    }


def prepare_lag_features(prices: np.ndarray, day_indices: np.ndarray, dates: List[datetime]) -> pd.DataFrame:
    s = pd.Series(prices)
    df = pd.DataFrame({
        "price": s,
        "day_idx": day_indices,
        "doy": [d.timetuple().tm_yday for d in dates],
    })
    df["lag_1"] = df["price"].shift(1)
    df["lag_3"] = df["price"].shift(3)
    df["lag_7"] = df["price"].shift(7)
    df["lag_14"] = df["price"].shift(14)
    df["roll_mean_7"] = df["price"].shift(1).rolling(7).mean()
    df["roll_std_7"] = df["price"].shift(1).rolling(7).std().fillna(0.0)
    df["sin_yr"] = np.sin(2 * np.pi * df["doy"] / 365.0)
    df["cos_yr"] = np.cos(2 * np.pi * df["doy"] / 365.0)
    return df.dropna().reset_index(drop=True)


@app.post("/predict-price")
def predict_price(req: PricePredictionRequest):
    min_obs = 30
    if len(req.historical_prices) < min_obs:
        return {
            "status": "insufficient_data",
            "crop_name": req.crop_name,
            "state": req.state,
            "district": req.district,
            "mandi_name": req.mandi_name,
            "current_price": req.current_price,
            "message": (
                f"Insufficient historical training data ({len(req.historical_prices)} records provided; "
                f"at least {min_obs} daily observations are required for a reliable Random Forest forecast)."
            ),
            "is_estimate": True,
            "disclaimer": "Reliable prediction unavailable due to insufficient historical data.",
        }

    # Parse, sort chronologically, deduplicate by date
    parsed = []
    for pt in req.historical_prices:
        try:
            dt = datetime.fromisoformat(pt.date.replace("Z", "+00:00")).replace(tzinfo=None)
            parsed.append((dt.date(), float(pt.modal_price)))
        except Exception:
            continue

    if len(parsed) < min_obs:
        return {
            "status": "insufficient_data",
            "crop_name": req.crop_name,
            "current_price": req.current_price,
            "message": "Historical dates could not be parsed cleanly to meet the 30-observation minimum.",
            "is_estimate": True,
            "disclaimer": "Reliable prediction unavailable.",
        }

    # Aggregate daily averages & reindex cleanly
    raw_df = pd.DataFrame(parsed, columns=["date", "price"])
    raw_df = raw_df.groupby("date", as_index=False)["price"].mean().sort_values("date")
    if len(raw_df) < min_obs or raw_df["price"].std() < 1e-3:
        return {
            "status": "insufficient_data",
            "crop_name": req.crop_name,
            "current_price": req.current_price,
            "message": (
                f"Only {len(raw_df)} distinct daily records or zero price variance found. "
                f"At least {min_obs} distinct daily observations with market variation are needed."
            ),
            "is_estimate": True,
            "disclaimer": "Reliable prediction unavailable due to insufficient distinct historical records.",
        }

    # Fill minor missing calendar gaps by linear interpolation so lag windows correspond to days
    full_idx = pd.date_range(raw_df["date"].min(), raw_df["date"].max(), freq="D")
    series_df = (
        raw_df.set_index(pd.to_datetime(raw_df["date"]))["price"]
        .reindex(full_idx)
        .interpolate(method="linear")
        .ffill()
        .bfill()
    )

    prices = series_df.to_numpy(dtype=float)
    dates = [d.to_pydatetime() for d in series_df.index]
    day_indices = np.arange(len(prices), dtype=float)

    feat_df = prepare_lag_features(prices, day_indices, dates)
    feature_cols = ["day_idx", "lag_1", "lag_3", "lag_7", "lag_14", "roll_mean_7", "roll_std_7", "sin_yr", "cos_yr"]

    if len(feat_df) < 16:
        return {
            "status": "insufficient_data",
            "crop_name": req.crop_name,
            "current_price": req.current_price,
            "message": "Not enough lag windows after feature engineering (minimum 30 continuous days required).",
            "is_estimate": True,
            "disclaimer": "Reliable prediction unavailable.",
        }

    X = feat_df[feature_cols]
    y = feat_df["price"]

    split = max(10, int(len(feat_df) * 0.8))
    if split >= len(feat_df) - 3:
        split = len(feat_df) - 4

    X_train, X_test = X.iloc[:split], X.iloc[split:]
    y_train, y_test = y.iloc[:split], y.iloc[split:]

    eval_rf = RandomForestRegressor(n_estimators=180, max_depth=10, min_samples_leaf=2, random_state=42, n_jobs=-1)
    eval_rf.fit(X_train, y_train)
    test_preds = eval_rf.predict(X_test)

    mae = float(mean_absolute_error(y_test, test_preds))
    rmse = float(np.sqrt(mean_squared_error(y_test, test_preds)))
    r2 = float(r2_score(y_test, test_preds)) if len(y_test) > 1 and np.std(y_test) > 1e-6 else 0.0
    mape = float(np.mean(np.abs((y_test - test_preds) / np.maximum(y_test, 1.0))) * 100.0)

    # Fit final model on all available lagged data
    final_rf = RandomForestRegressor(n_estimators=220, max_depth=12, min_samples_leaf=2, random_state=42, n_jobs=-1)
    final_rf.fit(X, y)

    # Anchor latest observation with current_price if provided and close in time
    buffer_prices = list(prices)
    buffer_prices[-1] = float(req.current_price)
    last_date = dates[-1]
    last_day_idx = float(day_indices[-1])

    forecast_series = []
    for step in range(1, 31):
        next_date = last_date + timedelta(days=step)
        next_day_idx = last_day_idx + step
        doy = next_date.timetuple().tm_yday

        row_features = pd.DataFrame([{
            "day_idx": next_day_idx,
            "lag_1": buffer_prices[-1],
            "lag_3": buffer_prices[-3],
            "lag_7": buffer_prices[-7],
            "lag_14": buffer_prices[-14],
            "roll_mean_7": float(np.mean(buffer_prices[-7:])),
            "roll_std_7": float(np.std(buffer_prices[-7:])),
            "sin_yr": float(np.sin(2 * np.pi * doy / 365.0)),
            "cos_yr": float(np.cos(2 * np.pi * doy / 365.0)),
        }])

        tree_preds = np.array([tree.predict(row_features.to_numpy())[0] for tree in final_rf.estimators_])
        mean_pred = float(np.mean(tree_preds))
        std_pred = float(np.std(tree_preds))

        # Keep prediction within realistic bounds relative to recent volatility
        recent_mean = float(np.mean(buffer_prices[-14:]))
        mean_pred = float(np.clip(mean_pred, recent_mean * 0.65, recent_mean * 1.45))

        uncertainty = max(mae * 0.5, std_pred) * (1 + step * 0.025)
        forecast_series.append({
            "day": step,
            "date": next_date.strftime("%Y-%m-%d"),
            "predicted_price": round(mean_pred, 2),
            "lower_bound": round(max(1.0, mean_pred - uncertainty), 2),
            "upper_bound": round(mean_pred + uncertainty, 2),
        })
        buffer_prices.append(mean_pred)

    pred_7d = forecast_series[6]["predicted_price"]
    pred_15d = forecast_series[14]["predicted_price"]
    pred_30d = forecast_series[29]["predicted_price"]

    pct_change_30d = ((pred_30d - req.current_price) / req.current_price) * 100.0
    if pct_change_30d >= 2.0:
        movement = "increase"
    elif pct_change_30d <= -2.0:
        movement = "decrease"
    else:
        movement = "stable"

    # Confidence score derived honestly from out-of-sample MAPE & sample depth
    mape_penalty = min(45.0, mape * 2.2)
    sample_bonus = min(15.0, len(feat_df) / 25.0)
    confidence_score = round(float(np.clip(82.0 - mape_penalty + sample_bonus, 35.0, 92.0)), 1)

    # Identify peak predicted window
    peak_item = max(forecast_series, key=lambda x: x["predicted_price"])
    peak_day = peak_item["day"]
    if movement == "decrease":
        selling_window = "Consider selling within the next 1–7 days before projected softening."
    elif movement == "increase":
        win_start = max(1, peak_day - 3)
        win_end = min(30, peak_day + 3)
        selling_window = f"Potential upside projected around Days {win_start}–{win_end} (est. peak ~₹{peak_item['predicted_price']:.0f}/qtl)."
    else:
        selling_window = "Prices appear relatively stable over the next 30 days; sell according to storage & cash-flow needs."

    return {
        "status": "available",
        "crop_name": req.crop_name,
        "state": req.state,
        "district": req.district,
        "mandi_name": req.mandi_name,
        "current_price": round(req.current_price, 2),
        "predicted_7d": pred_7d,
        "predicted_15d": pred_15d,
        "predicted_30d": pred_30d,
        "pct_change_30d": round(pct_change_30d, 2),
        "movement": movement,
        "confidence_score": confidence_score,
        "metrics": {
            "model_name": "RandomForestRegressor",
            "mae_inr": round(mae, 2),
            "rmse_inr": round(rmse, 2),
            "mape_pct": round(mape, 2),
            "r2": round(r2, 4),
            "training_samples": int(len(feat_df)),
            "distinct_days_input": int(len(raw_df)),
        },
        "recommended_selling_window": selling_window,
        "forecast_series": forecast_series,
        "is_estimate": True,
        "disclaimer": (
            "Forecasts are statistical estimates generated by a Random Forest Regressor from historical "
            "mandi trends. Weather shocks, policy changes, and arrival surges can alter actual market prices. "
            "This is not a financial guarantee."
        ),
    }
