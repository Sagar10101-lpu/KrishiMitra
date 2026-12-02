# KrishiMitra – Krishi Mandi Price Prediction & Crop Suggestion Platform

**Tagline:** *Smart Farming. Better Decisions. Higher Profits.*

KrishiMitra is a full-stack agricultural technology web application built to help Indian farmers select suitable crops based on soil and weather parameters, explore current mandi prices per quintal, analyze historical market trends, find nearby agricultural mandis, evaluate AI-powered 7/15/30-day price forecasts, and identify better selling windows transparently.

---

## Project Architecture & Structure

```text
KrishiMitra/
  frontend/                 # React.js + Vite + Tailwind CSS + Recharts + Axios
    src/
      components/           # Navbar, Footer, ProtectedRoute, DataSourceBadge, DisclaimerBanner, HeroIllustration
      constants/            # Indian states, districts, soils, seasons, commodities
      context/              # AuthContext (JWT session state)
      layouts/              # Responsive DashboardLayout with sidebar navigation
      pages/                # Landing, Login, Register, Dashboard, CropSuggestion, MandiPrices, Trends, Prediction, NearbyMandis, BestTimeToSell, ProfileSaved, Admin
      services/             # Axios client with JWT interceptor
  backend/                  # Node.js + Express.js + Mongoose + JWT + bcryptjs
    config/                 # Environment loader & MongoDB connection (with optional dev memory fallback)
    controllers/            # Request handlers for auth, users, crops, recommendations, mandi, prices, predictions, nearby mandis, saved data, admin
    middleware/             # JWT auth, role-based access control, validation, error handler
    models/                 # 8 Mongoose schemas (User, Crop, Mandi, MandiPrice, CropRecommendation, PricePrediction, SavedCrop, SavedMandi)
    routes/                 # 10 modular Express route groups (/api/*)
    scripts/                # Database seed script & end-to-end API smoke test
    services/               # Agmarknet/data.gov.in integration, ML microservice client, Haversine geo distance service
    server.js               # Express entry point
  ml-service/               # Python 3.12 + FastAPI + Scikit-learn + Pandas + NumPy
    datasets/               # Generated agronomic crop training dataset
    models/                 # Trained RandomForestClassifier (.joblib) & evaluation metadata (.json)
    training/               # Model training & benchmark evaluation script
    app.py                  # FastAPI microservice (/health, /recommend-crop, /predict-price)
    requirements.txt        # Python dependencies
  .env.example              # Environment configuration template
  .gitignore
  README.md
```

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router v7, Recharts, Axios, Lucide React
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, Helmet, CORS
- **Database:** MongoDB (with `ALLOW_MEMORY_DB_FALLBACK=true` dev fallback using `mongodb-memory-server` when local `mongod` is not running)
- **AI/ML Microservice:** Python, FastAPI, Uvicorn, Scikit-learn (`RandomForestClassifier` & `RandomForestRegressor`), Pandas, NumPy, Joblib

---

## Prerequisites

- **Node.js** v18+ (tested with v24.x) and **npm**
- **Python** 3.10+ (tested with 3.12.6)
- **MongoDB** Community Server (local `mongodb://127.0.0.1:27017/krishimitra`) or a MongoDB Atlas URI. *(Note: In development, if no local MongoDB server is running and `ALLOW_MEMORY_DB_FALLBACK=true`, the backend starts a temporary in-memory MongoDB instance automatically.)*

---

## Installation & Setup

### 1. Configure Environment Variables

Copy `.env.example` to `.env` at the project root (or inside `backend/.env`):

```bash
cp .env.example .env
```

Key variables:
- `MONGO_URI`: Your MongoDB connection string (default: `mongodb://127.0.0.1:27017/krishimitra`)
- `JWT_SECRET`: Strong random string for signing JWT tokens
- `ML_SERVICE_URL`: URL of the Python FastAPI ML service (default: `http://127.0.0.1:8000`)
- `DATA_GOV_API_KEY`: Optional Government of India Open Data API key for live Agmarknet mandi arrivals (obtain free from [data.gov.in](https://data.gov.in/))
- `OPENWEATHER_API_KEY`: Optional OpenWeatherMap API key (obtain from [openweathermap.org](https://openweathermap.org/api))

### 2. Set Up & Train Python ML Service

```powershell
cd ml-service
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python training/generate_and_train.py
```

This creates `datasets/crop_recommendation_dataset.csv`, trains the Random Forest Crop Classifier, runs the Random Forest Regressor benchmark, and outputs model artifacts in `ml-service/models/`.

### 3. Install Backend Dependencies & Seed Database

```powershell
cd backend
npm install
npm run seed   # Optional if using a running MongoDB instance; server.js also auto-seeds empty dev DBs
```

### 4. Install Frontend Dependencies

```powershell
cd frontend
npm install
```

---

## Running the Application (3 Terminals)

1. **Start Python ML Service (Port 8000):**
   ```powershell
   cd ml-service
   .\.venv\Scripts\uvicorn app:app --host 127.0.0.1 --port 8000
   ```

2. **Start Node.js Backend (Port 5000):**
   ```powershell
   cd backend
   npm run dev
   ```

3. **Start React Vite Frontend (Port 5173):**
   ```powershell
   cd frontend
   npm run dev
   ```

Open **http://localhost:5173** in your browser.

---

## Sample Login Credentials (Local Testing)

- **Farmer Account:**
  - **Email:** `farmer@krishimitra.in`
  - **Password:** `Farmer@123`
- **Admin Account:**
  - **Email:** `admin@krishimitra.in`
  - **Password:** `Admin@123`

*(Or use the quick-fill demo buttons on the `/login` page or register a brand-new farmer account at `/register`.)*

---

## Data Transparency: Live API vs Sample Data vs ML Estimates

KrishiMitra strictly distinguishes every data category across both backend responses and UI badges:
- **Live Agmarknet Data:** When `DATA_GOV_API_KEY` is configured in `.env`, `/api/mandi/prices` queries the official `data.gov.in` Agmarknet resource (`9ef84268-d588-465a-a308-a864a43d0070`) and labels records as **Live Agmarknet API**.
- **Curated Sample Dataset:** When no API key is configured (or the external API is unreachable), KrishiMitra falls back to MongoDB's 365-day curated sample mandi dataset and visibly labels all screens with **Sample Dataset**.
- **ML Estimates:** Crop suggestions (`RandomForestClassifier`) and 7/15/30-day price projections (`RandomForestRegressor`) are always tagged as **ML Prediction Estimate** with explicit disclaimers noting they are statistical estimates, not financial guarantees.
- **Insufficient Data Guard:** If a crop/mandi has fewer than 30 distinct daily observations (for example, test commodity **Jute** in Bardhaman), the prediction module explicitly reports **Reliable Prediction Unavailable** rather than fabricating misleading forecasts.

---

## Demonstration Workflow

1. **Landing Page (`/`):** Review the hero, feature overview, how-it-works steps, and illustrative benchmarks.
2. **Authentication (`/register` or `/login`):** Sign in as `farmer@krishimitra.in` (or register a new farmer).
3. **Farmer Dashboard (`/dashboard`):** View personalized profile info, saved crops count, latest mandi rates, nearby mandis, 30-day trend chart, and recent activity.
4. **Crop Recommendation (`/dashboard/crop-recommendation`):** Enter soil NPK, pH, rainfall, temperature, soil type, and season to inspect the top 5 ranked crops, reasons, and save a crop.
5. **Mandi Price Explorer (`/dashboard/mandi-prices`):** Search commodities, filter by State/District/Mandi, sort by lowest/highest price, and save a mandi comparison.
6. **Historical Price Trends (`/dashboard/price-trends`):** Switch between `7d`, `30d`, `3m`, `6m`, and `1y` and toggle between *Compare Mandis* and *Min/Modal/Max*.
7. **AI Price Prediction (`/dashboard/price-prediction`):** Run a 30-day Random Forest forecast on `Wheat` (shows 7d/15d/30d estimates, MAE/RMSE/MAPE, and confidence band) and test `Jute` to see the insufficient-data safeguard.
8. **Nearby Mandi Finder (`/dashboard/nearby-mandis`):** Search by State, District, or PIN code (`141401`) and compare prices across nearest mandis first.
9. **Best Time to Sell (`/dashboard/best-time-to-sell`):** Review current vs 30-day/180-day averages, ML movement, and cross-mandi comparison.
10. **Profile & Saved Data (`/dashboard/profile`):** Edit farmer profile details and manage saved crops, mandi comparisons, and AI history.
11. **Admin Console (`/dashboard/admin`):** Sign in with `admin@krishimitra.in` to view registered farmers, crop catalog, add/delete sample mandi prices, and check live backend/DB/ML status.
