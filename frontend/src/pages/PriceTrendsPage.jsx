import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, BarChart3, Minus } from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../services/api';
import { COMMON_COMMODITIES } from '../constants/indiaLocations';
import DataSourceBadge from '../components/DataSourceBadge';

const RANGES = [
  { key: '7d', label: '7 Days' },
  { key: '30d', label: '30 Days' },
  { key: '3m', label: '3 Months' },
  { key: '6m', label: '6 Months' },
  { key: '1y', label: '1 Year' },
];

const LINE_COLORS = ['#143D23', '#2E7D32', '#EAB308', '#0284C7', '#DC2626'];

export default function PriceTrendsPage() {
  const [commodity, setCommodity] = useState('Wheat');
  const [range, setRange] = useState('3m');
  const [compareMode, setCompareMode] = useState('mandis'); // 'mandis' | 'spread'
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get('/prices/trends', { params: { commodity, range } })
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load price trends.'))
      .finally(() => setLoading(false));
  }, [commodity, range]);

  const summary = data?.summary;
  const mandis = data?.availableMandis || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900">Historical Price Trends</h1>
          <p className="text-sm text-slate-600">
            Analyze historical modal, minimum, and maximum price movements and compare mandis.
          </p>
        </div>
        <DataSourceBadge
          type={data?.dataSource?.isSample === false ? 'agmarknet_live' : 'sample_dataset'}
          label={data?.dataSource?.label || 'Sample Historical Dataset'}
        />
      </div>

      {/* Controls */}
      <div className="card-surface flex flex-wrap items-end justify-between gap-4 p-5">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="input-label">Select Crop</label>
            <select
              className="input-field min-w-[180px]"
              value={commodity}
              onChange={(e) => setCommodity(e.target.value)}
            >
              {COMMON_COMMODITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">Chart View</label>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
              <button
                type="button"
                onClick={() => setCompareMode('mandis')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  compareMode === 'mandis' ? 'bg-forest-800 text-white' : 'text-slate-600'
                }`}
              >
                Compare Mandis
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('spread')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  compareMode === 'spread' ? 'bg-forest-800 text-white' : 'text-slate-600'
                }`}
              >
                Min / Modal / Max
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => setRange(r.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                range === r.key
                  ? 'bg-agri-500 text-white shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-agri-50'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Average Modal Price</p>
            <p className="mt-1.5 text-2xl font-extrabold text-forest-900">₹{summary.avgPrice}/qtl</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Period Minimum</p>
            <p className="mt-1.5 text-2xl font-extrabold text-slate-800">₹{summary.minPrice}/qtl</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Period Maximum</p>
            <p className="mt-1.5 text-2xl font-extrabold text-agri-600">₹{summary.maxPrice}/qtl</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Period Movement</p>
            <div className="mt-1.5 flex items-center gap-1.5">
              {summary.movementDirection === 'up' && <ArrowUpRight className="h-5 w-5 text-emerald-600" />}
              {summary.movementDirection === 'down' && <ArrowDownRight className="h-5 w-5 text-red-600" />}
              {summary.movementDirection === 'stable' && <Minus className="h-5 w-5 text-slate-500" />}
              <span
                className={`text-2xl font-extrabold ${
                  summary.movementPct > 0
                    ? 'text-emerald-700'
                    : summary.movementPct < 0
                      ? 'text-red-600'
                      : 'text-slate-700'
                }`}
              >
                {summary.movementPct > 0 ? `+${summary.movementPct}%` : `${summary.movementPct}%`}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Chart */}
      <div className="card-surface p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900">
            <BarChart3 className="h-5 w-5 text-agri-600" />
            {commodity} Price Trajectory ({RANGES.find((r) => r.key === range)?.label})
          </h2>
          <span className="text-xs text-slate-500">{summary?.dataPoints || 0} market records</span>
        </div>

        <div className="h-80 w-full">
          {loading ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">Loading chart...</div>
          ) : !data?.series?.length ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">
              No historical price records found for {commodity}.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                <Tooltip formatter={(val) => [`₹${val}/qtl`]} />
                <Legend />
                {compareMode === 'mandis' && mandis.length > 0 ? (
                  mandis.map((mName, idx) => (
                    <Line
                      key={mName}
                      type="monotone"
                      dataKey={mName}
                      stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                      strokeWidth={2.2}
                      dot={false}
                      connectNulls
                    />
                  ))
                ) : (
                  <>
                    <Line type="monotone" dataKey="maxPrice" name="Max Price" stroke="#16A34A" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="modalPrice" name="Modal Price" stroke="#143D23" strokeWidth={2.8} dot={false} />
                    <Line type="monotone" dataKey="minPrice" name="Min Price" stroke="#EAB308" strokeWidth={2} dot={false} />
                  </>
                )}
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Mandi Comparison Table */}
      {data?.mandiComparison?.length > 0 && (
        <div className="card-surface overflow-hidden">
          <div className="border-b border-slate-100 px-6 py-4">
            <h3 className="text-base font-bold text-forest-900">Mandi-Wise Historical Comparison ({commodity})</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-agri-50 text-xs font-bold uppercase text-forest-800">
                <tr>
                  <th className="px-4 py-3">Mandi</th>
                  <th className="px-4 py-3">District / State</th>
                  <th className="px-4 py-3">Period Min</th>
                  <th className="px-4 py-3">Period Avg</th>
                  <th className="px-4 py-3">Period Max</th>
                  <th className="px-4 py-3">Latest Modal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data.mandiComparison.map((m) => (
                  <tr key={m.mandiName}>
                    <td className="px-4 py-3 font-bold text-forest-900">{m.mandiName}</td>
                    <td className="px-4 py-3 text-slate-600">{m.district}, {m.state}</td>
                    <td className="px-4 py-3">₹{m.minPrice}</td>
                    <td className="px-4 py-3 font-semibold">₹{m.avgPrice}</td>
                    <td className="px-4 py-3">₹{m.maxPrice}</td>
                    <td className="px-4 py-3 font-bold text-agri-600">₹{m.latestPrice}/qtl</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
