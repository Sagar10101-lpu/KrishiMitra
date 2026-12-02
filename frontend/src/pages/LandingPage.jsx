import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  IndianRupee,
  MapPin,
  ShieldAlert,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import HeroIllustration from '../components/HeroIllustration';

const FEATURES = [
  {
    title: 'Mandi Prices',
    description:
      'Search and filter current minimum, maximum, and modal prices per quintal across Indian mandis with clear live/sample source labels.',
    icon: IndianRupee,
    color: 'bg-emerald-50 text-agri-600',
  },
  {
    title: 'Crop Suggestions',
    description:
      'Enter soil NPK, pH, season, rainfall, and temperature to get top-5 suitable crops ranked by our Random Forest Classifier.',
    icon: Sprout,
    color: 'bg-green-50 text-forest-800',
  },
  {
    title: 'Price Prediction',
    description:
      'Analyze 7, 15, and 30-day mandi price estimates with confidence bands, R²/MAE metrics, and honest insufficient-data checks.',
    icon: TrendingUp,
    color: 'bg-harvest-100 text-amber-800',
  },
  {
    title: 'Nearby Mandis',
    description:
      'Locate nearby agricultural mandis by state, district, or PIN code and compare commodity prices across markets before transporting.',
    icon: MapPin,
    color: 'bg-emerald-50 text-agri-700',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Create Your Farmer Profile',
    detail: 'Register with your state, district, village, soil type, and land area for personalized insights.',
  },
  {
    step: '02',
    title: 'Get AI Crop & Market Insights',
    detail: 'Run soil-based crop recommendations, explore mandi rates, and inspect multi-month price trends.',
  },
  {
    step: '03',
    title: 'Evaluate Selling Windows',
    detail: 'Compare 30-day Random Forest price projections against historical averages and nearby mandis.',
  },
];

const ILLUSTRATIVE_STATS = [
  { value: '18+', label: 'Major Indian Crops Modeled', note: 'Illustrative dataset coverage' },
  { value: '16+', label: 'Sample Regional Mandis', note: 'Across 12 agricultural states' },
  { value: '30-Day', label: 'ML Forecast Horizon', note: '7 / 15 / 30-day estimates' },
  { value: '100%', label: 'Transparent Data Labels', note: 'Live API vs Sample vs ML' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F6FAF7] text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-gradient-to-b from-white via-[#F6FAF7] to-[#EDF7EF] py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-agri-50 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-forest-800">
              <Sprout className="h-3.5 w-3.5 text-agri-500" />
              KrishiMitra • Smart Farming. Better Decisions. Higher Profits.
            </span>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-forest-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
              Make Smarter Farming Decisions with AI
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              KrishiMitra empowers Indian farmers to select suitable crops using soil and weather parameters,
              compare mandi prices per quintal, inspect historical market trends, find nearby mandis, and
              evaluate AI-powered price estimates before selling produce.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/register" className="btn-primary px-6 py-3.5 text-base">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a href="#features" className="btn-secondary px-6 py-3.5 text-base">
                Explore Features
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-agri-500" />
                Agmarknet / data.gov.in Ready
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-agri-500" />
                Random Forest ML Models
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-agri-500" />
                No Guaranteed Profit Claims
              </span>
            </div>
          </div>

          <HeroIllustration />
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-agri-600">Platform Capabilities</p>
            <h2 className="mt-2 text-3xl font-extrabold text-forest-900 sm:text-4xl">
              Everything Farmers Need in One Workspace
            </h2>
            <p className="mt-3 text-sm text-slate-600 sm:text-base">
              Built for clarity, transparency, and practical agricultural decision-making across sowing and selling cycles.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="card-surface flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${feat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-forest-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-y border-emerald-900/10 bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-agri-600">How It Works</p>
            <h2 className="mt-2 text-3xl font-extrabold text-forest-900 sm:text-4xl">
              From Soil Testing to Mandi Sale
            </h2>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map((item) => (
              <div key={item.step} className="relative rounded-2xl border border-emerald-900/10 bg-[#F8FCF9] p-7">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-forest-800 text-sm font-extrabold text-harvest-400">
                  {item.step}
                </span>
                <h3 className="mt-4 text-lg font-bold text-forest-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Illustrative Statistics & Transparency */}
      <section id="about" className="bg-forest-800 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-harvest-400">
                Illustrative Platform Coverage
              </p>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                Built with Real ML Models & Transparent Data Sources
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-emerald-100">
              <ShieldAlert className="h-3.5 w-3.5 text-harvest-400" />
              Illustrative figures for local & academic demonstration
            </span>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {ILLUSTRATIVE_STATS.map((st) => (
              <div key={st.label} className="rounded-2xl border border-white/10 bg-white/5 p-6">
                <p className="text-3xl font-extrabold text-harvest-400">{st.value}</p>
                <p className="mt-2 text-sm font-bold text-white">{st.label}</p>
                <p className="mt-1 text-xs text-emerald-200/75">{st.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-6 rounded-2xl bg-forest-900/70 p-6 sm:flex-row">
            <div className="flex items-start gap-3">
              <BarChart3 className="mt-0.5 h-6 w-6 shrink-0 text-harvest-400" />
              <div>
                <p className="font-bold text-white">Ready to explore KrishiMitra?</p>
                <p className="text-sm text-emerald-100/80">
                  Register as a farmer or sign in with the sample farmer account on the login page.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-3">
              <Link to="/login" className="rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
                Login
              </Link>
              <Link to="/register" className="rounded-xl bg-harvest-400 px-5 py-2.5 text-sm font-bold text-forest-900 hover:bg-harvest-500">
                Register Free
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
