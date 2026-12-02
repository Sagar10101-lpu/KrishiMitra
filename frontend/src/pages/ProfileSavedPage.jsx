import { useEffect, useState } from 'react';
import { Bookmark, Save, Trash2, User } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { INDIAN_STATES_DISTRICTS, SOIL_TYPES } from '../constants/indiaLocations';

export default function ProfileSavedPage() {
  const { user, updateUser } = useAuth();
  const states = Object.keys(INDIAN_STATES_DISTRICTS);

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    mobileNumber: user?.mobileNumber || '',
    state: user?.state || 'Punjab',
    district: user?.district || 'Ludhiana',
    village: user?.village || '',
    pinCode: user?.pinCode || '',
    landAreaAcres: user?.landAreaAcres || 2.5,
    primarySoilType: user?.primarySoilType || 'Alluvial',
  });

  const [savedCrops, setSavedCrops] = useState([]);
  const [savedMandis, setSavedMandis] = useState([]);
  const [recHistory, setRecHistory] = useState([]);
  const [predHistory, setPredHistory] = useState([]);
  const [activeTab, setActiveTab] = useState('crops');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const loadAll = async () => {
    try {
      const [cropsRes, mandisRes, recRes, predRes] = await Promise.all([
        api.get('/saved/crops'),
        api.get('/saved/mandis'),
        api.get('/recommendations/history'),
        api.get('/predictions/history'),
      ]);
      setSavedCrops(cropsRes.data.savedCrops || []);
      setSavedMandis(mandisRes.data.savedMandis || []);
      setRecHistory(recRes.data.history || []);
      setPredHistory(predRes.data.history || []);
    } catch {
      setErrorMsg('Failed to load saved farmer records.');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setErrorMsg('');
    setSavingProfile(true);
    try {
      const { data } = await api.put('/users/profile', {
        ...profileForm,
        landAreaAcres: Number(profileForm.landAreaAcres),
      });
      updateUser(data.user);
      setStatusMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const deleteSavedCrop = async (id) => {
    await api.delete(`/saved/crops/${id}`);
    setSavedCrops((prev) => prev.filter((c) => c._id !== id));
  };

  const deleteSavedMandi = async (id) => {
    await api.delete(`/saved/mandis/${id}`);
    setSavedMandis((prev) => prev.filter((m) => m._id !== id));
  };

  const districts = INDIAN_STATES_DISTRICTS[profileForm.state] || [profileForm.district];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-forest-900">Farmer Profile & Saved Records</h1>
        <p className="text-sm text-slate-600">
          Update your farm profile and manage saved crops, mandi comparisons, recommendations, and forecasts.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <form onSubmit={handleProfileSave} className="card-surface p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <User className="h-5 w-5 text-agri-600" />
            <h2 className="text-base font-bold text-forest-900">Personal & Farm Details</h2>
          </div>

          {statusMsg && (
            <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-medium text-emerald-800">
              {statusMsg}
            </div>
          )}
          {errorMsg && (
            <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="input-label">Full Name</label>
              <input
                type="text"
                required
                className="input-field"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="input-label">Email (Read Only)</label>
              <input type="email" disabled className="input-field bg-slate-50 text-slate-500" value={user?.email || ''} />
            </div>

            <div>
              <label className="input-label">Mobile Number</label>
              <input
                type="tel"
                maxLength={10}
                required
                className="input-field"
                value={profileForm.mobileNumber}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, mobileNumber: e.target.value.replace(/\D/g, '') })
                }
              />
            </div>

            <div>
              <label className="input-label">PIN Code</label>
              <input
                type="text"
                maxLength={6}
                className="input-field"
                value={profileForm.pinCode}
                onChange={(e) => setProfileForm({ ...profileForm, pinCode: e.target.value.replace(/\D/g, '') })}
              />
            </div>

            <div>
              <label className="input-label">State</label>
              <select
                className="input-field"
                value={profileForm.state}
                onChange={(e) => {
                  const st = e.target.value;
                  setProfileForm({
                    ...profileForm,
                    state: st,
                    district: (INDIAN_STATES_DISTRICTS[st] || [''])[0],
                  });
                }}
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
                value={profileForm.district}
                onChange={(e) => setProfileForm({ ...profileForm, district: e.target.value })}
              >
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Village</label>
              <input
                type="text"
                required
                className="input-field"
                value={profileForm.village}
                onChange={(e) => setProfileForm({ ...profileForm, village: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Land Area (Acres)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="input-field"
                value={profileForm.landAreaAcres}
                onChange={(e) => setProfileForm({ ...profileForm, landAreaAcres: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="input-label">Primary Soil Type</label>
              <select
                className="input-field"
                value={profileForm.primarySoilType}
                onChange={(e) => setProfileForm({ ...profileForm, primarySoilType: e.target.value })}
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary mt-5 w-full">
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>

        {/* Saved Data Tabs */}
        <div className="card-surface p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Bookmark className="h-5 w-5 text-agri-600" />
              <h2 className="text-base font-bold text-forest-900">Saved Data & History</h2>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'crops', label: `Saved Crops (${savedCrops.length})` },
                { id: 'mandis', label: `Mandi Comparisons (${savedMandis.length})` },
                { id: 'recs', label: `Recommendations (${recHistory.length})` },
                { id: 'preds', label: `Predictions (${predHistory.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    activeTab === t.id ? 'bg-forest-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-agri-50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-3">
            {activeTab === 'crops' &&
              (savedCrops.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No saved crops yet.</p>
              ) : (
                savedCrops.map((c) => (
                  <div key={c._id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-agri-50/40 p-4">
                    <div>
                      <p className="font-bold text-forest-900">{c.cropName}</p>
                      <p className="text-xs text-slate-600">
                        Season: {c.expectedSeason || '—'} • Duration: {c.estimatedDuration || '—'} • Water:{' '}
                        {c.waterRequirement || '—'}
                      </p>
                      {c.notes && <p className="mt-1 text-xs italic text-slate-500">{c.notes}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteSavedCrop(c._id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      title="Remove saved crop"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              ))}

            {activeTab === 'mandis' &&
              (savedMandis.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No saved mandi comparisons yet.</p>
              ) : (
                savedMandis.map((m) => (
                  <div key={m._id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-bold text-forest-900">{m.title}</p>
                        <p className="text-xs text-slate-500">
                          {m.cropName} • Saved {new Date(m.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteSavedMandi(m._id)}
                        className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        title="Delete comparison"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {m.mandis.map((item, i) => (
                        <span key={i} className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
                          {item.mandiName}: <strong>₹{item.modalPrice}/qtl</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              ))}

            {activeTab === 'recs' &&
              (recHistory.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No crop recommendation history yet.</p>
              ) : (
                recHistory.map((r) => (
                  <div key={r._id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-forest-900">
                        {r.inputs.season} • {r.inputs.soilType} Soil ({r.inputs.district}, {r.inputs.state})
                      </p>
                      <span className="text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">
                      Top Matches: {r.recommendations.map((x) => `${x.cropName} (${x.suitabilityScore}%)`).join(', ')}
                    </p>
                  </div>
                ))
              ))}

            {activeTab === 'preds' &&
              (predHistory.length === 0 ? (
                <p className="py-8 text-center text-sm text-slate-500">No price prediction history yet.</p>
              ) : (
                predHistory.map((p) => (
                  <div key={p._id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-bold text-forest-900">
                        {p.cropName} — {p.mandiName || p.state}
                      </p>
                      <span className="text-xs text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</span>
                    </div>
                    {p.status === 'available' ? (
                      <p className="mt-1 text-xs text-slate-600">
                        Current: ₹{p.currentPrice} → 7d: ₹{p.predicted7d} | 15d: ₹{p.predicted15d} | 30d: ₹{p.predicted30d} ({p.movement})
                      </p>
                    ) : (
                      <p className="mt-1 text-xs text-amber-700">Insufficient data ({p.message})</p>
                    )}
                  </div>
                ))
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
