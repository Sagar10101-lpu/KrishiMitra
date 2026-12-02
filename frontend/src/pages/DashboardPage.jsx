import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Clock,
  IndianRupee,
  MapPin,
  Sprout,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api from '../services/api';
import DataSourceBadge from '../components/DataSourceBadge';

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/users/dashboard-summary')
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard data.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-28 animate-pulse rounded-2xl bg-emerald-100/60" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const { profile, stats, latestRecommendedCrops, savedCrops, latestPrices, nearbyMandis, trendCommodity, priceTrend, recentActivity } = summary;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-forest-900 via-forest-800 to-agri-700 p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-harvest-400">
              Welcome back, Farmer
            </p>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Namaste, {profile.fullName}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/85">
              {profile.village}, {profile.district}, {profile.state} • {profile.landAreaAcres} Acres ({profile.primarySoilType} Soil)
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/dashboard/crop-recommendation" className="rounded-xl bg-harvest-400 px-4 py-2.5 text-sm font-bold text-forest-900 transition hover:bg-harvest-500">
              Suggest Crops
            </Link>
            <Link to="/dashboard/price-prediction" className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20">
              Predict Prices
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Saved Crops</span>
            <Sprout className="h-5 w-5 text-agri-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest-900">{stats.savedCropsCount}</p>
          <p className="mt-1 text-xs text-slate-500">In your watchlist</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Latest Mandi Rate</span>
            <IndianRupee className="h-5 w-5 text-agri-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest-900">
            ₹{latestPrices[0]?.modalPrice || '—'}
          </p>
          <p className="mt-1 truncate text-xs text-slate-500">
            {latestPrices[0] ? `${latestPrices[0].commodity} • ${latestPrices[0].mandiName}` : 'No market feed'}
          </p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">AI Crop Runs</span>
            <Activity className="h-5 w-5 text-harvest-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest-900">{stats.recommendationsCount}</p>
          <p className="mt-1 text-xs text-slate-500">ML suitability analyses</p>
        </div>

        <div className="card-surface p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">Price Forecasts</span>
            <TrendingUp className="h-5 w-5 text-forest-700" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-forest-900">{stats.predictionsCount}</p>
          <p className="mt-1 text-xs text-slate-500">Saved Mandi Comparisons: {stats.savedMandisCount}</p>
        </div>
      </div>

      {/* Main Grid: Chart + Quick Actions & Recommended Crops */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-6 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-forest-900">
                30-Day Mandi Price Trend ({trendCommodity})
              </h2>
              <p className="text-xs text-slate-500">Average modal price (INR / Quintal)</p>
            </div>
            <DataSourceBadge type="sample_dataset" label="Sample Historical Data" />
          </div>

          <div className="h-72 w-full">
            {priceTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={priceTrend}>
                  <defs>
                    <linearGradient id="dashPriceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2E7D32" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(v) => v.slice(5)} />
                  <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                  <Tooltip formatter={(val) => [`₹${val}/qtl`, 'Modal Price']} />
                  <Area
                    type="monotone"
                    dataKey="modalPrice"
                    stroke="#2E7D32"
                    strokeWidth={2.5}
                    fill="url(#dashPriceGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                No trend data available yet.
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions + Farmer Card */}
        <div className="space-y-6">
          <div className="card-surface p-6">
            <h2 className="text-base font-bold text-forest-900">Quick Actions</h2>
            <div className="mt-4 grid gap-2.5">
              <Link
                to="/dashboard/mandi-prices"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-agri-500 hover:bg-agri-50"
              >
                <span className="flex items-center gap-2.5">
                  <IndianRupee className="h-4 w-4 text-agri-600" />
                  Explore Mandi Prices
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/dashboard/nearby-mandis"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-agri-500 hover:bg-agri-50"
              >
                <span className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 text-agri-600" />
                  Find Nearby Mandis
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </Link>
              <Link
                to="/dashboard/best-time-to-sell"
                className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-800 transition hover:border-agri-500 hover:bg-agri-50"
              >
                <span className="flex items-center gap-2.5">
                  <Clock className="h-4 w-4 text-amber-600" />
                  Best Time to Sell
                </span>
                <ArrowUpRight className="h-4 w-4 text-slate-400" />
              </Link>
            </div>
          </div>

          <div className="card-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-forest-900">Saved / Recommended Crops</h2>
              <Link to="/dashboard/profile" className="text-xs font-semibold text-agri-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-3 space-y-2.5">
              {(latestRecommendedCrops.length ? latestRecommendedCrops.slice(0, 3) : savedCrops.slice(0, 3)).map((c) => (
                <div
                  key={c._id || c.cropName}
                  className="flex items-center justify-between rounded-xl bg-agri-50/70 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-sm font-bold text-forest-900">{c.cropName}</p>
                    <p className="text-xs text-slate-500">
                      {c.expectedSeason} • {c.waterRequirement || 'Standard water'}
                    </p>
                  </div>
                  {c.suitabilityScore && (
                    <span className="rounded-full bg-agri-500 px-2.5 py-0.5 text-xs font-bold text-white">
                      {c.suitabilityScore}%
                    </span>
                  )}
                </div>
              ))}
              {latestRecommendedCrops.length === 0 && savedCrops.length === 0 && (
                <p className="text-xs text-slate-500">Run Crop Suggestion to see personalized recommendations.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Latest Prices, Nearby Mandis, Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-forest-900">Mandi Price Snapshot</h2>
            <Link to="/dashboard/mandi-prices" className="text-xs font-semibold text-agri-600 hover:underline">
              Explore
            </Link>
          </div>
          <div className="space-y-2.5">
            {latestPrices.map((p) => (
              <div key={p._id} className="flex items-center justify-between border-b border-slate-100 pb-2 last:border-0">
                <div>
                  <p className="text-sm font-bold text-slate-800">{p.commodity}</p>
                  <p className="text-xs text-slate-500">{p.mandiName}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-agri-600">₹{p.modalPrice}/qtl</p>
                  <p className="text-[11px] text-slate-400">
                    ₹{p.minPrice}–₹{p.maxPrice}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-forest-900">Mandis in {profile.state}</h2>
            <Link to="/dashboard/nearby-mandis" className="text-xs font-semibold text-agri-600 hover:underline">
              Locate
            </Link>
          </div>
          <div className="space-y-3">
            {nearbyMandis.map((m) => (
              <div key={m._id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                <p className="text-sm font-bold text-forest-900">{m.name}</p>
                <p className="text-xs text-slate-600">
                  {m.district}, {m.state} • PIN {m.pinCode}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">Ph: {m.contactPhone}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-6">
          <h2 className="mb-3 text-base font-bold text-forest-900">Recent Activity</h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500">
              No recent predictions or crop suggestions yet. Try running a crop suggestion or price forecast!
            </p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((act) => (
                <div key={act.id} className="rounded-xl border border-slate-100 p-3">
                  <p className="text-sm font-semibold text-forest-900">{act.title}</p>
                  <p className="text-xs text-slate-600">{act.detail}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    {new Date(act.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
