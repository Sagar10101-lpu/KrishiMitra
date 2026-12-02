import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  Loader2,
  Minus,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../services/api';
import { COMMON_COMMODITIES, INDIAN_STATES_DISTRICTS } from '../constants/indiaLocations';
import DataSourceBadge from '../components/DataSourceBadge';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function PricePredictionPage() {
  const states = Object.keys(INDIAN_STATES_DISTRICTS);
  const [mandisList, setMandisList] = useState([]);

  const [form, setForm] = useState({
    cropName: 'Wheat',
    state: 'Punjab',
    district: 'Ludhiana',
    mandiName: 'Khanna Grain Market',
    currentPrice: 2520,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    api
      .get('/mandi/filters')
      .then((res) => {
        setMandisList(res.data.mandis || []);
      })
      .catch(() => {});
  }, []);

  // Auto-lookup latest price when crop/state/mandi changes
  useEffect(() => {
    api
      .get('/mandi/prices', {
        params: {
          search: form.cropName,
          state: form.state || undefined,
          mandi: form.mandiName || undefined,
          limit: 1,
        },
      })
      .then((res) => {
        const latest = res.data.records?.[0];
        if (latest?.modalPrice) {
          setForm((prev) => ({ ...prev, currentPrice: latest.modalPrice }));
        }
      })
      .catch(() => {});
  }, [form.cropName, form.state, form.mandiName]);

  const handleStateChange = (newState) => {
    const firstDist = (INDIAN_STATES_DISTRICTS[newState] || [''])[0];
    const matchingMandi = mandisList.find((m) => m.state === newState)?.name || '';
    setForm((prev) => ({
      ...prev,
      state: newState,
      district: firstDist,
      mandiName: matchingMandi,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/predictions', {
        ...form,
        currentPrice: Number(form.currentPrice),
      });
      const pred = data.prediction;
      setResult(pred);

      const histPoints = (data.historicalSeries || []).slice(-30).map((h) => ({
        date: h.date,
        historicalPrice: h.modalPrice,
        predictedPrice: null,
        lowerBound: null,
        upperBound: null,
      }));
      const forecastPoints = (pred.forecastSeries || []).map((f) => ({
        date: f.date,
        historicalPrice: null,
        predictedPrice: f.predictedPrice,
        lowerBound: f.lowerBound,
        upperBound: f.upperBound,
      }));
      setChartData([...histPoints, ...forecastPoints]);
    } catch (err) {
      setError(err.response?.data?.message || 'Price prediction failed. Check ML service availability.');
    } finally {
      setLoading(false);
    }
  };

  const stateMandis = mandisList.filter((m) => !form.state || m.state === form.state);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900">AI Mandi Price Prediction</h1>
          <p className="text-sm text-slate-600">
            Forecast 7, 15, and 30-day commodity price trends using Random Forest Regression on historical mandi data.
          </p>
        </div>
        <DataSourceBadge type="ml_estimate" label="Random Forest Regression" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <form onSubmit={handleSubmit} className="card-surface p-6 lg:col-span-4">
          <h2 className="text-base font-bold text-forest-900">Forecast Parameters</h2>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mt-4 space-y-4">
            <div>
              <label className="input-label">Crop Name</label>
              <select
                className="input-field"
                value={form.cropName}
                onChange={(e) => setForm({ ...form, cropName: e.target.value })}
              >
                {COMMON_COMMODITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-400">
                Tip: Select “Jute” to verify honest handling when historical data is insufficient (&lt;30 days).
              </p>
            </div>

            <div>
              <label className="input-label">State</label>
              <select
                className="input-field"
                value={form.state}
                onChange={(e) => handleStateChange(e.target.value)}
              >
                {states.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">District</label>
              <select
                className="input-field"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              >
                {(INDIAN_STATES_DISTRICTS[form.state] || [form.district]).map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Mandi</label>
              <select
                className="input-field"
                value={form.mandiName}
                onChange={(e) => setForm({ ...form, mandiName: e.target.value })}
              >
                <option value="">State-wide Average</option>
                {stateMandis.map((m) => (
                  <option key={m._id} value={m.name}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Current Market Price (INR / Quintal)</label>
              <input
                type="number"
                required
                min="100"
                className="input-field"
                value={form.currentPrice}
                onChange={(e) => setForm({ ...form, currentPrice: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full py-3">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Training & Forecasting...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Run 30-Day Price Prediction
              </>
            )}
          </button>
        </form>

        {/* Result Panel */}
        <div className="space-y-5 lg:col-span-8">
          {!result && !loading && (
            <div className="card-surface flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-harvest-100 text-amber-800">
                <TrendingUp className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-forest-900">AI Mandi Price Forecaster</h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Select a crop and market on the left to evaluate historical prices, train a Random Forest
                Regression model, and view 7, 15, and 30-day estimated projections.
              </p>
            </div>
          )}

          {result?.status === 'insufficient_data' && (
            <div className="card-surface border-amber-300 bg-amber-50/70 p-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />
                <div>
                  <h3 className="text-lg font-bold text-amber-950">Reliable Prediction Unavailable</h3>
                  <p className="mt-1 text-sm text-amber-900">{result.message}</p>
                  <p className="mt-2 text-xs text-amber-800">
                    To prevent misleading forecasts, KrishiMitra does not generate predictions when historical
                    observations are below the 30-day minimum threshold.
                  </p>
                </div>
              </div>
            </div>
          )}

          {result?.status === 'available' && (
            <>
              <DisclaimerBanner
                title="Statistical Estimate — Not a Financial Guarantee"
                message={result.disclaimer}
              />

              {/* 7/15/30 Day Cards */}
              <div className="grid gap-4 sm:grid-cols-4">
                <div className="card-surface p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">7-Day Estimate</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-forest-900">₹{result.predicted7d}</p>
                  <p className="text-[11px] text-slate-400">per quintal</p>
                </div>
                <div className="card-surface p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">15-Day Estimate</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-forest-900">₹{result.predicted15d}</p>
                  <p className="text-[11px] text-slate-400">per quintal</p>
                </div>
                <div className="card-surface p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">30-Day Estimate</p>
                  <p className="mt-1.5 text-2xl font-extrabold text-agri-600">₹{result.predicted30d}</p>
                  <p className="text-[11px] text-slate-400">
                    {result.pctChange30d > 0 ? `+${result.pctChange30d}%` : `${result.pctChange30d}%`} vs current
                  </p>
                </div>
                <div className="card-surface p-4">
                  <p className="text-xs font-semibold uppercase text-slate-500">Expected Movement</p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    {result.movement === 'increase' && <ArrowUpRight className="h-5 w-5 text-emerald-600" />}
                    {result.movement === 'decrease' && <ArrowDownRight className="h-5 w-5 text-red-600" />}
                    {result.movement === 'stable' && <Minus className="h-5 w-5 text-slate-500" />}
                    <span className="text-lg font-extrabold capitalize text-forest-900">{result.movement}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">Confidence: {result.confidenceScore}%</p>
                </div>
              </div>

              {/* Selling Window & Model Metrics */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="card-surface border-l-4 border-l-agri-500 p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-agri-600">
                    Recommended Selling Window
                  </p>
                  <p className="mt-2 text-sm font-semibold text-forest-900">
                    {result.recommendedSellingWindow}
                  </p>
                </div>

                <div className="card-surface p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Model Evaluation Metrics ({result.metrics?.modelName})
                  </p>
                  <div className="mt-2 grid grid-cols-4 gap-2 text-center">
                    <div className="rounded-lg bg-slate-50 p-2">
                      <p className="text-[10px] text-slate-500">MAE</p>
                      <p className="text-xs font-bold text-forest-900">₹{result.metrics?.maeInr}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <p className="text-[10px] text-slate-500">RMSE</p>
                      <p className="text-xs font-bold text-forest-900">₹{result.metrics?.rmseInr}</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <p className="text-[10px] text-slate-500">MAPE</p>
                      <p className="text-xs font-bold text-forest-900">{result.metrics?.mapePct}%</p>
                    </div>
                    <div className="rounded-lg bg-slate-50 p-2">
                      <p className="text-[10px] text-slate-500">Samples</p>
                      <p className="text-xs font-bold text-forest-900">{result.metrics?.trainingSamples}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Historical vs Predicted Graph */}
              <div className="card-surface p-6">
                <h3 className="mb-4 text-base font-bold text-forest-900">
                  Historical vs Predicted Modal Price ({result.cropName})
                </h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                      <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                      <Tooltip formatter={(val) => (val ? [`₹${val}/qtl`] : ['—'])} />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="historicalPrice"
                        name="Historical Modal Price"
                        stroke="#143D23"
                        strokeWidth={2.5}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="predictedPrice"
                        name="Predicted Price (ML)"
                        stroke="#EAB308"
                        strokeWidth={2.8}
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="upperBound"
                        name="Upper Estimate Band"
                        stroke="#86EFAC"
                        strokeDasharray="4 4"
                        dot={false}
                      />
                      <Line
                        type="monotone"
                        dataKey="lowerBound"
                        name="Lower Estimate Band"
                        stroke="#FCA5A5"
                        strokeDasharray="4 4"
                        dot={false}
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
