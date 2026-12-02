import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Loader2, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../services/api';
import { COMMON_COMMODITIES, INDIAN_STATES_DISTRICTS } from '../constants/indiaLocations';
import DataSourceBadge from '../components/DataSourceBadge';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function BestTimeToSellPage() {
  const [commodity, setCommodity] = useState('Wheat');
  const [state, setState] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchInsights = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/prices/best-time-to-sell', {
        params: { commodity, state: state || undefined },
      });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to analyze selling window for the selected filters.');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [commodity, state]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900">Best Time to Sell Insights</h1>
          <p className="text-sm text-slate-600">
            Compare current prices with 30-day & 180-day historical averages, ML forecasts, and cross-mandi rates.
          </p>
        </div>
        <DataSourceBadge type="ml_estimate" label={data?.dataSource?.label || 'Historical + ML Analysis'} />
      </div>

      {/* Filter Bar */}
      <div className="card-surface flex flex-wrap items-end gap-4 p-5">
        <div>
          <label className="input-label">Crop / Commodity</label>
          <select className="input-field min-w-[180px]" value={commodity} onChange={(e) => setCommodity(e.target.value)}>
            {COMMON_COMMODITIES.filter((c) => c !== 'Jute').map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="input-label">State (Optional)</label>
          <select className="input-field min-w-[180px]" value={state} onChange={(e) => setState(e.target.value)}>
            <option value="">All Available States</option>
            {Object.keys(INDIAN_STATES_DISTRICTS).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <button type="button" onClick={fetchInsights} className="btn-primary">
          <Clock className="h-4 w-4" />
          Refresh Analysis
        </button>
      </div>

      {loading && (
        <div className="card-surface flex items-center justify-center gap-2 p-12 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-agri-500" />
          Evaluating historical trends and ML projections...
        </div>
      )}

      {error && !loading && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">{error}</div>
      )}

      {data && !loading && (
        <>
          <DisclaimerBanner
            title="Advisory Disclaimer — No Guaranteed Profits"
            message={data.disclaimer}
          />

          {/* Key Price Benchmarks */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">Current Modal Price</p>
              <p className="mt-1.5 text-2xl font-extrabold text-forest-900">₹{data.currentPrice}/qtl</p>
              <p className="text-xs text-slate-500">{data.selectedMandi}</p>
            </div>
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">30-Day Historical Avg</p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-800">₹{data.historicalAvg30d}/qtl</p>
              <p className="text-xs text-slate-500">
                Current is {data.vs30Pct > 0 ? `+${data.vs30Pct}%` : `${data.vs30Pct}%`} vs 30d avg
              </p>
            </div>
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">180-Day Historical Avg</p>
              <p className="mt-1.5 text-2xl font-extrabold text-slate-800">₹{data.historicalAvg180d}/qtl</p>
              <p className="text-xs text-slate-500">
                Current is {data.vs180Pct > 0 ? `+${data.vs180Pct}%` : `${data.vs180Pct}%`} vs 6m avg
              </p>
            </div>
            <div className="card-surface p-4">
              <p className="text-xs font-semibold uppercase text-slate-500">30-Day ML Estimate</p>
              <p className="mt-1.5 text-2xl font-extrabold text-agri-600">
                {data.mlForecast?.status === 'available' ? `₹${data.mlForecast.predicted30d}/qtl` : 'Unavailable'}
              </p>
              <p className="text-xs capitalize text-slate-500">
                {data.mlForecast?.status === 'available'
                  ? `Trend: ${data.mlForecast.movement} (${data.mlForecast.confidenceScore}% conf.)`
                  : 'Using historical analysis only'}
              </p>
            </div>
          </div>

          {/* Recommendation & Reasoning */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="card-surface border-l-4 border-l-agri-500 p-6">
              <div className="flex items-center gap-2 text-agri-700">
                <TrendingUp className="h-5 w-5" />
                <h2 className="text-lg font-extrabold text-forest-900">Suggested Selling Window</h2>
              </div>
              <p className="mt-3 rounded-xl bg-agri-50 p-4 text-sm font-bold text-forest-900">
                {data.recommendedWindow}
              </p>

              <h3 className="mt-5 text-xs font-bold uppercase tracking-wider text-slate-500">
                Transparent Reasoning
              </h3>
              <ul className="mt-2.5 space-y-2.5 text-sm text-slate-700">
                {data.insights.map((reason, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-agri-500" />
                    <span>{reason}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Cross-Mandi Comparison Bar Chart */}
            <div className="card-surface p-6">
              <h2 className="mb-4 text-lg font-bold text-forest-900">
                Cross-Mandi Modal Price Comparison ({data.commodity})
              </h2>
              <div className="h-72 w-full">
                {data.mandiComparison?.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.mandiComparison} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                      <XAxis type="number" tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="mandiName" width={140} tick={{ fontSize: 11 }} />
                      <Tooltip formatter={(v) => [`₹${v}/qtl`, 'Latest Modal Price']} />
                      <Bar dataKey="latestPrice" fill="#2E7D32" radius={[0, 8, 8, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-500">
                    No mandis to compare.
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
