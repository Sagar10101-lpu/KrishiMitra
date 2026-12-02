import { useEffect, useState } from 'react';
import { Activity, Database, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import api from '../services/api';

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [farmers, setFarmers] = useState([]);
  const [crops, setCrops] = useState([]);
  const [prices, setPrices] = useState([]);
  const [systemStatus, setSystemStatus] = useState(null);
  const [tab, setTab] = useState('farmers');
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const [newPrice, setNewPrice] = useState({
    commodity: 'Wheat',
    mandiName: 'Khanna Grain Market',
    state: 'Punjab',
    district: 'Ludhiana',
    minPrice: 2350,
    maxPrice: 2550,
    modalPrice: 2450,
  });

  const loadAdminData = async () => {
    try {
      const [statsRes, farmersRes, cropsRes, pricesRes, sysRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/farmers'),
        api.get('/admin/crops'),
        api.get('/admin/mandi-prices'),
        api.get('/admin/system-status'),
      ]);
      setStats(statsRes.data.stats);
      setFarmers(farmersRes.data.farmers || []);
      setCrops(cropsRes.data.crops || []);
      setPrices(pricesRes.data.prices || []);
      setSystemStatus(sysRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin console.');
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleAddSamplePrice = async (e) => {
    e.preventDefault();
    setMsg('');
    setError('');
    try {
      const { data } = await api.post('/admin/mandi-prices', newPrice);
      setPrices((prev) => [data.price, ...prev]);
      setMsg('Sample mandi price record added.');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to add sample price.');
    }
  };

  const handleDeletePrice = async (id) => {
    await api.delete(`/admin/mandi-prices/${id}`);
    setPrices((prev) => prev.filter((p) => p._id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-forest-900">
            <ShieldCheck className="h-6 w-6 text-agri-600" />
            Admin Operations Console
          </h1>
          <p className="text-sm text-slate-600">
            Manage registered farmers, crop catalog, sample mandi prices, and inspect API/ML status.
          </p>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
      {msg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{msg}</div>}

      {/* Usage Stats */}
      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Registered Farmers</p>
            <p className="mt-1 text-2xl font-extrabold text-forest-900">{stats.farmersCount}</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Crop Records</p>
            <p className="mt-1 text-2xl font-extrabold text-forest-900">{stats.cropsCount}</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">Mandi Price Entries</p>
            <p className="mt-1 text-2xl font-extrabold text-agri-600">{stats.mandiPricesCount}</p>
          </div>
          <div className="card-surface p-4">
            <p className="text-xs font-semibold uppercase text-slate-500">AI Queries Logged</p>
            <p className="mt-1 text-2xl font-extrabold text-forest-900">
              {stats.recommendationsCount + stats.predictionsCount}
            </p>
          </div>
        </div>
      )}

      {/* System Health Cards */}
      {systemStatus && (
        <div className="grid gap-4 md:grid-cols-3">
          <div className="card-surface p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-forest-900">
              <Activity className="h-4 w-4 text-agri-500" />
              Express Backend
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Status: <span className="font-bold text-emerald-700">{systemStatus.backend.status}</span> • Uptime:{' '}
              {systemStatus.backend.uptimeSeconds}s
            </p>
          </div>
          <div className="card-surface p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-forest-900">
              <Database className="h-4 w-4 text-agri-500" />
              MongoDB Storage
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Mode: <span className="font-bold text-forest-800">{systemStatus.database.mode}</span> • Connected:{' '}
              {String(systemStatus.database.connected)}
            </p>
          </div>
          <div className="card-surface p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-forest-900">
              <Users className="h-4 w-4 text-amber-600" />
              Python ML Service
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Available:{' '}
              <span className={systemStatus.mlService.available ? 'font-bold text-emerald-700' : 'font-bold text-red-600'}>
                {String(systemStatus.mlService.available)}
              </span>{' '}
              • Agmarknet Key: {systemStatus.externalApis.agmarknetConfigured ? 'Configured' : 'Sample Fallback'}
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2">
        {[
          { key: 'farmers', label: 'Registered Users' },
          { key: 'crops', label: 'Crop Catalog' },
          { key: 'prices', label: 'Manage Sample Mandi Prices' },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-xl px-4 py-2 text-xs font-bold ${
              tab === t.key ? 'bg-forest-800 text-white' : 'bg-white text-slate-700 border border-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'farmers' && (
        <div className="card-surface overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-agri-50 text-xs font-bold uppercase text-forest-800">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {farmers.map((f) => (
                <tr key={f._id}>
                  <td className="px-4 py-3 font-bold text-forest-900">{f.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{f.email}</td>
                  <td className="px-4 py-3 text-slate-600">{f.mobileNumber}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {f.village}, {f.district}, {f.state}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-agri-100 px-2.5 py-0.5 text-xs font-bold uppercase text-forest-800">
                      {f.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'crops' && (
        <div className="card-surface overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-agri-50 text-xs font-bold uppercase text-forest-800">
              <tr>
                <th className="px-4 py-3">Crop</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Seasons</th>
                <th className="px-4 py-3">Water</th>
                <th className="px-4 py-3">Yield / Acre</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {crops.map((c) => (
                <tr key={c._id}>
                  <td className="px-4 py-3 font-bold text-forest-900">
                    {c.name} <span className="text-xs font-normal text-slate-400">{c.hindiName}</span>
                  </td>
                  <td className="px-4 py-3">{c.category}</td>
                  <td className="px-4 py-3">{c.seasons.join(', ')}</td>
                  <td className="px-4 py-3">{c.waterRequirement}</td>
                  <td className="px-4 py-3">{c.estimatedYieldPerAcre}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'prices' && (
        <div className="space-y-5">
          <form onSubmit={handleAddSamplePrice} className="card-surface p-5">
            <h3 className="text-sm font-bold text-forest-900">Add Sample Mandi Price Record</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-4 lg:grid-cols-7">
              <input
                className="input-field"
                placeholder="Commodity"
                value={newPrice.commodity}
                onChange={(e) => setNewPrice({ ...newPrice, commodity: e.target.value })}
                required
              />
              <input
                className="input-field"
                placeholder="Mandi Name"
                value={newPrice.mandiName}
                onChange={(e) => setNewPrice({ ...newPrice, mandiName: e.target.value })}
                required
              />
              <input
                className="input-field"
                placeholder="State"
                value={newPrice.state}
                onChange={(e) => setNewPrice({ ...newPrice, state: e.target.value })}
                required
              />
              <input
                className="input-field"
                placeholder="District"
                value={newPrice.district}
                onChange={(e) => setNewPrice({ ...newPrice, district: e.target.value })}
                required
              />
              <input
                type="number"
                className="input-field"
                placeholder="Min ₹"
                value={newPrice.minPrice}
                onChange={(e) => setNewPrice({ ...newPrice, minPrice: e.target.value })}
                required
              />
              <input
                type="number"
                className="input-field"
                placeholder="Max ₹"
                value={newPrice.maxPrice}
                onChange={(e) => setNewPrice({ ...newPrice, maxPrice: e.target.value })}
                required
              />
              <input
                type="number"
                className="input-field"
                placeholder="Modal ₹"
                value={newPrice.modalPrice}
                onChange={(e) => setNewPrice({ ...newPrice, modalPrice: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn-primary mt-3">
              <Plus className="h-4 w-4" />
              Add Sample Record
            </button>
          </form>

          <div className="card-surface overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-agri-50 text-xs font-bold uppercase text-forest-800">
                <tr>
                  <th className="px-4 py-3">Commodity</th>
                  <th className="px-4 py-3">Mandi</th>
                  <th className="px-4 py-3">Modal ₹</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {prices.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 font-bold text-forest-900">{p.commodity}</td>
                    <td className="px-4 py-3">{p.mandiName} ({p.state})</td>
                    <td className="px-4 py-3 font-semibold text-agri-700">₹{p.modalPrice}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(p.arrivalDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-xs">{p.source}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleDeletePrice(p._id)}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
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
