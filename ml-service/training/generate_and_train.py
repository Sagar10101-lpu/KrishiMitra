"""
Training pipeline for KrishiMitra AI/ML models:
1. Crop Recommendation Model (RandomForestClassifier with ColumnTransformer)
2. Mandi Price Forecasting Validation Benchmark (RandomForestRegressor)

Outputs:
- datasets/crop_recommendation_dataset.csv
- models/crop_recommender.joblib
- models/crop_metadata.json
- models/price_model_meta.json
"""

from __future__ import annotations

import json
from pathlib import Path
import numpy as np
import pandas as pd
import joblib
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.metrics import accuracy_score, f1_score, mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

BASE_DIR = Path(__file__).resolve().parent.parent
DATASETS_DIR = BASE_DIR / "datasets"
MODELS_DIR = BASE_DIR / "models"
DATASETS_DIR.mkdir(parents=True, exist_ok=True)
MODELS_DIR.mkdir(parents=True, exist_ok=True)

STATE_TO_REGION = {
    "Punjab": "North",
    "Haryana": "North",
    "Uttar Pradesh": "North",
    "Uttarakhand": "North",
    "Himachal Pradesh": "North",
    "Rajasthan": "West",
    "Gujarat": "West",
    "Maharashtra": "West",
    "Madhya Pradesh": "Central",
    "Chhattisgarh": "Central",
    "Bihar": "East",
    "West Bengal": "East",
    "Odisha": "East",
    "Jharkhand": "East",
    "Assam": "NorthEast",
    "Andhra Pradesh": "South",
    "Telangana": "South",
    "Karnataka": "South",
    "Tamil Nadu": "South",
    "Kerala": "South",
}

CROP_PROFILES = {
    "Rice": {
        "n": (70, 110), "p": (35, 60), "k": (35, 60), "ph": (5.5, 7.2),
        "temp": (22, 34), "rainfall": (140, 260),
        "soils": ["Alluvial", "Clay", "Laterite"],
        "seasons": ["Kharif", "Rabi"],
        "regions": ["East", "South", "North", "Central"],
        "duration": "115–140 days",
        "water_req": "High",
        "yield_qtl_per_acre": "18–24 qtl/acre",
        "summary": "Thrives in warm, humid conditions with high moisture retention and adequate nitrogen.",
    },
    "Wheat": {
        "n": (80, 125), "p": (40, 65), "k": (30, 55), "ph": (6.0, 7.8),
        "temp": (12, 24), "rainfall": (45, 105),
        "soils": ["Alluvial", "Black", "Clay"],
        "seasons": ["Rabi"],
        "regions": ["North", "Central", "West", "East"],
        "duration": "120–145 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "16–22 qtl/acre",
        "summary": "Cool-season cereal suited to fertile alluvial/clay soils with moderate winter moisture.",
    },
    "Maize": {
        "n": (65, 105), "p": (35, 60), "k": (30, 50), "ph": (5.8, 7.5),
        "temp": (20, 32), "rainfall": (65, 135),
        "soils": ["Alluvial", "Red", "Black"],
        "seasons": ["Kharif", "Rabi", "Zaid"],
        "regions": ["South", "Central", "North", "East", "West"],
        "duration": "95–115 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "18–26 qtl/acre",
        "summary": "Versatile crop performing well in well-drained soils across moderate rainfall zones.",
    },
    "Cotton": {
        "n": (65, 110), "p": (30, 55), "k": (35, 65), "ph": (6.2, 8.2),
        "temp": (24, 36), "rainfall": (55, 115),
        "soils": ["Black", "Alluvial", "Red"],
        "seasons": ["Kharif"],
        "regions": ["West", "Central", "South", "North"],
        "duration": "150–180 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "8–13 qtl/acre",
        "summary": "Well-suited for deep black cotton soils with warm temperatures and moderate rainfall.",
    },
    "Sugarcane": {
        "n": (110, 165), "p": (45, 80), "k": (55, 95), "ph": (6.0, 7.8),
        "temp": (24, 35), "rainfall": (110, 210),
        "soils": ["Alluvial", "Black", "Clay"],
        "seasons": ["Kharif", "Rabi"],
        "regions": ["North", "West", "South"],
        "duration": "300–365 days",
        "water_req": "High",
        "yield_qtl_per_acre": "300–420 qtl/acre",
        "summary": "Long-duration cash crop requiring high nitrogen, potassium, and reliable irrigation.",
    },
    "Soybean": {
        "n": (20, 45), "p": (45, 75), "k": (30, 55), "ph": (6.0, 7.5),
        "temp": (22, 32), "rainfall": (70, 140),
        "soils": ["Black", "Red", "Alluvial"],
        "seasons": ["Kharif"],
        "regions": ["Central", "West", "South"],
        "duration": "90–110 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "7–11 qtl/acre",
        "summary": "Nitrogen-fixing oilseed pulse adapted to central/western black soils in Kharif.",
    },
    "Groundnut": {
        "n": (18, 40), "p": (40, 65), "k": (35, 60), "ph": (5.8, 7.3),
        "temp": (23, 34), "rainfall": (50, 110),
        "soils": ["Sandy", "Red", "Alluvial"],
        "seasons": ["Kharif", "Zaid"],
        "regions": ["West", "South", "Central"],
        "duration": "105–125 days",
        "water_req": "Low-Medium",
        "yield_qtl_per_acre": "8–12 qtl/acre",
        "summary": "Prefers friable sandy or red loams that allow easy pegging and pod development.",
    },
    "Mustard": {
        "n": (45, 80), "p": (25, 50), "k": (20, 45), "ph": (6.0, 7.8),
        "temp": (12, 23), "rainfall": (25, 65),
        "soils": ["Alluvial", "Sandy", "Black"],
        "seasons": ["Rabi"],
        "regions": ["North", "West", "Central", "East"],
        "duration": "110–135 days",
        "water_req": "Low",
        "yield_qtl_per_acre": "6–9 qtl/acre",
        "summary": "Low-water Rabi oilseed ideal for cool winters and light to medium alluvial soils.",
    },
    "Chickpea": {
        "n": (15, 35), "p": (35, 60), "k": (20, 45), "ph": (6.2, 8.0),
        "temp": (14, 25), "rainfall": (25, 65),
        "soils": ["Black", "Alluvial", "Sandy"],
        "seasons": ["Rabi"],
        "regions": ["Central", "West", "North", "South"],
        "duration": "100–125 days",
        "water_req": "Low",
        "yield_qtl_per_acre": "6–9 qtl/acre",
        "summary": "Drought-tolerant Rabi pulse requiring minimal nitrogen and cool dry ripening.",
    },
    "Pigeonpea": {
        "n": (18, 40), "p": (35, 60), "k": (25, 50), "ph": (5.8, 7.8),
        "temp": (23, 35), "rainfall": (55, 115),
        "soils": ["Red", "Black", "Alluvial"],
        "seasons": ["Kharif"],
        "regions": ["West", "Central", "South", "East"],
        "duration": "140–180 days",
        "water_req": "Low-Medium",
        "yield_qtl_per_acre": "5–8 qtl/acre",
        "summary": "Deep-rooted Kharif pulse (Tur/Arhar) resilient to dry spells in red and black soils.",
    },
    "Bajra": {
        "n": (35, 65), "p": (20, 40), "k": (20, 40), "ph": (6.2, 8.3),
        "temp": (26, 38), "rainfall": (25, 65),
        "soils": ["Sandy", "Red", "Black"],
        "seasons": ["Kharif", "Zaid"],
        "regions": ["West", "North", "South"],
        "duration": "75–95 days",
        "water_req": "Low",
        "yield_qtl_per_acre": "8–12 qtl/acre",
        "summary": "Heat- and drought-hardy millet tailored to low-rainfall sandy and dryland belts.",
    },
    "Jowar": {
        "n": (40, 70), "p": (25, 45), "k": (25, 45), "ph": (6.0, 8.2),
        "temp": (24, 36), "rainfall": (35, 85),
        "soils": ["Black", "Red", "Sandy"],
        "seasons": ["Kharif", "Rabi"],
        "regions": ["West", "South", "Central"],
        "duration": "95–115 days",
        "water_req": "Low",
        "yield_qtl_per_acre": "9–13 qtl/acre",
        "summary": "Resilient millet suited to semi-arid black and red soil regions.",
    },
    "Onion": {
        "n": (65, 100), "p": (40, 65), "k": (50, 85), "ph": (6.0, 7.5),
        "temp": (18, 30), "rainfall": (45, 95),
        "soils": ["Alluvial", "Red", "Black"],
        "seasons": ["Rabi", "Kharif"],
        "regions": ["West", "South", "Central", "North"],
        "duration": "100–130 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "80–120 qtl/acre",
        "summary": "High-value bulb crop needing balanced potassium and well-drained fertile soils.",
    },
    "Potato": {
        "n": (85, 130), "p": (55, 85), "k": (70, 110), "ph": (5.2, 6.8),
        "temp": (13, 23), "rainfall": (45, 95),
        "soils": ["Alluvial", "Sandy", "Red"],
        "seasons": ["Rabi"],
        "regions": ["North", "East", "Central", "West"],
        "duration": "85–110 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "85–125 qtl/acre",
        "summary": "Cool-weather tuber favoring slightly acidic loamy soils rich in potassium.",
    },
    "Tomato": {
        "n": (75, 115), "p": (50, 80), "k": (55, 90), "ph": (5.8, 7.2),
        "temp": (19, 30), "rainfall": (50, 110),
        "soils": ["Red", "Alluvial", "Black"],
        "seasons": ["Kharif", "Rabi", "Zaid"],
        "regions": ["South", "West", "Central", "East", "North"],
        "duration": "90–120 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "100–160 qtl/acre",
        "summary": "Fast-growing horticultural crop performing strongly with balanced NPK and moderate warmth.",
    },
    "Turmeric": {
        "n": (60, 95), "p": (40, 65), "k": (65, 105), "ph": (5.0, 6.8),
        "temp": (22, 32), "rainfall": (120, 220),
        "soils": ["Red", "Laterite", "Alluvial"],
        "seasons": ["Kharif"],
        "regions": ["South", "East", "NorthEast", "West"],
        "duration": "210–260 days",
        "water_req": "High",
        "yield_qtl_per_acre": "20–30 qtl/acre (dry)",
        "summary": "Warm, humid spice crop favoring well-drained red/laterite soils with strong potash.",
    },
    "Chilli": {
        "n": (65, 100), "p": (40, 65), "k": (45, 75), "ph": (5.8, 7.5),
        "temp": (22, 33), "rainfall": (60, 125),
        "soils": ["Black", "Red", "Alluvial"],
        "seasons": ["Kharif", "Rabi"],
        "regions": ["South", "West", "Central", "East"],
        "duration": "120–150 days",
        "water_req": "Medium",
        "yield_qtl_per_acre": "10–16 qtl/acre (dry)",
        "summary": "High-demand spice thriving in warm climates and fertile black or red loams.",
    },
    "Lentil": {
        "n": (15, 32), "p": (32, 55), "k": (20, 40), "ph": (6.0, 7.6),
        "temp": (13, 24), "rainfall": (30, 70),
        "soils": ["Alluvial", "Clay", "Black"],
        "seasons": ["Rabi"],
        "regions": ["North", "Central", "East"],
        "duration": "105–125 days",
        "water_req": "Low",
        "yield_qtl_per_acre": "5–7 qtl/acre",
        "summary": "Low-input Rabi pulse (Masoor) well adapted to northern and central alluvial plains.",
    },
}


def generate_crop_dataset(samples_per_crop: int = 180, seed: int = 42) -> pd.DataFrame:
    rng = np.random.default_rng(seed)
    rows = []
    for crop_name, prof in CROP_PROFILES.items():
        for _ in range(samples_per_crop):
            n = float(rng.uniform(*prof["n"]) + rng.normal(0, 4.0))
            p = float(rng.uniform(*prof["p"]) + rng.normal(0, 3.0))
            k = float(rng.uniform(*prof["k"]) + rng.normal(0, 3.0))
            ph = float(np.clip(rng.uniform(*prof["ph"]) + rng.normal(0, 0.18), 4.2, 9.0))
            temp = float(np.clip(rng.uniform(*prof["temp"]) + rng.normal(0, 1.4), 6.0, 44.0))
            rainfall = float(np.clip(rng.uniform(*prof["rainfall"]) + rng.normal(0, 8.0), 10.0, 350.0))
            soil = str(rng.choice(prof["soils"]))
            season = str(rng.choice(prof["seasons"]))
            region = str(rng.choice(prof["regions"]))

            rows.append({
                "nitrogen": round(max(5.0, n), 2),
                "phosphorus": round(max(5.0, p), 2),
                "potassium": round(max(5.0, k), 2),
                "ph": round(ph, 2),
                "temperature": round(temp, 2),
                "rainfall": round(rainfall, 2),
                "soil_type": soil,
                "season": season,
                "region": region,
                "crop": crop_name,
            })

    df = pd.DataFrame(rows).sample(frac=1.0, random_state=seed).reset_index(drop=True)
    return df


def train_crop_recommender() -> dict:
    df = generate_crop_dataset()
    dataset_path = DATASETS_DIR / "crop_recommendation_dataset.csv"
    df.to_csv(dataset_path, index=False)

    feature_cols = [
        "nitrogen", "phosphorus", "potassium", "ph",
        "temperature", "rainfall", "soil_type", "season", "region",
    ]
    numeric_cols = ["nitrogen", "phosphorus", "potassium", "ph", "temperature", "rainfall"]
    categorical_cols = ["soil_type", "season", "region"]

    X = df[feature_cols]
    y = df["crop"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    preprocessor = ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), numeric_cols),
            ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_cols),
        ]
    )

    pipeline = Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            (
                "classifier",
                RandomForestClassifier(
                    n_estimators=220,
                    max_depth=18,
                    min_samples_leaf=2,
                    random_state=42,
                    n_jobs=-1,
                ),
            ),
        ]
    )

    pipeline.fit(X_train, y_train)
    y_pred = pipeline.predict(X_test)
    acc = float(accuracy_score(y_test, y_pred))
    f1 = float(f1_score(y_test, y_pred, average="macro"))

    # Refit on full dataset for production inference while keeping honest holdout metrics
    pipeline.fit(X, y)

    model_path = MODELS_DIR / "crop_recommender.joblib"
    joblib.dump(pipeline, model_path)

    metadata = {
        "model_name": "RandomForestClassifier",
        "feature_columns": feature_cols,
        "classes": list(pipeline.classes_),
        "dataset_rows": int(len(df)),
        "holdout_accuracy": round(acc, 4),
        "holdout_macro_f1": round(f1, 4),
        "state_to_region": STATE_TO_REGION,
        "crop_profiles": CROP_PROFILES,
    }
    with open(MODELS_DIR / "crop_metadata.json", "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"[Crop Recommender] Trained on {len(df)} rows | Holdout Accuracy={acc:.4f} | Macro F1={f1:.4f}")
    return metadata


def benchmark_price_forecaster() -> dict:
    """
    Create a synthetic seasonal daily price benchmark dataset and evaluate
    the RandomForestRegressor lag-feature forecasting pipeline so baseline metrics exist.
    """
    rng = np.random.default_rng(42)
    days = 365
    t = np.arange(days)
    # Realistic seasonal wholesale modal price curve (e.g., INR/Quintal)
    prices = 2450 + 280 * np.sin(2 * np.pi * t / 180) + 0.65 * t + rng.normal(0, 32, size=days)
    df = pd.DataFrame({
        "day_idx": t,
        "modal_price": np.round(prices, 2),
    })
    df["lag_1"] = df["modal_price"].shift(1)
    df["lag_3"] = df["modal_price"].shift(3)
    df["lag_7"] = df["modal_price"].shift(7)
    df["lag_14"] = df["modal_price"].shift(14)
    df["roll_mean_7"] = df["modal_price"].shift(1).rolling(7).mean()
    df["roll_std_7"] = df["modal_price"].shift(1).rolling(7).std().fillna(0.0)
    df["sin_yr"] = np.sin(2 * np.pi * df["day_idx"] / 365.0)
    df["cos_yr"] = np.cos(2 * np.pi * df["day_idx"] / 365.0)
    df = df.dropna().reset_index(drop=True)

    features = ["day_idx", "lag_1", "lag_3", "lag_7", "lag_14", "roll_mean_7", "roll_std_7", "sin_yr", "cos_yr"]
    split = int(len(df) * 0.8)
    X_train, X_test = df[features].iloc[:split], df[features].iloc[split:]
    y_train, y_test = df["modal_price"].iloc[:split], df["modal_price"].iloc[split:]

    rf = RandomForestRegressor(n_estimators=200, max_depth=12, random_state=42, n_jobs=-1)
    rf.fit(X_train, y_train)
    preds = rf.predict(X_test)

    mae = float(mean_absolute_error(y_test, preds))
    rmse = float(np.sqrt(mean_squared_error(y_test, preds)))
    r2 = float(r2_score(y_test, preds))

    price_meta = {
        "model_name": "RandomForestRegressor",
        "min_required_observations": 30,
        "benchmark_mae_inr": round(mae, 2),
        "benchmark_rmse_inr": round(rmse, 2),
        "benchmark_r2": round(r2, 4),
        "features": features,
    }
    with open(MODELS_DIR / "price_model_meta.json", "w", encoding="utf-8") as f:
        json.dump(price_meta, f, indent=2)

    print(f"[Price Forecaster Benchmark] MAE=₹{mae:.2f} | RMSE=₹{rmse:.2f} | R2={r2:.4f}")
    return price_meta


if __name__ == "__main__":
    train_crop_recommender()
    benchmark_price_forecaster()
