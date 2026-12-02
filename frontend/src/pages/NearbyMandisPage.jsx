import { useEffect, useState } from 'react';
import { Clock, MapPin, Navigation, Phone, Search } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { COMMON_COMMODITIES, INDIAN_STATES_DISTRICTS } from '../constants/indiaLocations';
import DataSourceBadge from '../components/DataSourceBadge';

export default function NearbyMandisPage() {
  const { user } = useAuth();
  const states = Object.keys(INDIAN_STATES_DISTRICTS);

  const [state, setState] = useState(user?.state && INDIAN_STATES_DISTRICTS[user.state] ? user.state : 'Punjab');
  const [district, setDistrict] = useState(user?.district || 'Ludhiana');
  const [village, setVillage] = useState(user?.village || '');
  const [pinCode, setPinCode] = useState(user?.pinCode || '');
  const [crop, setCrop] = useState('Wheat');

  const [mandis, setMandis] = useState([]);
  const [referenceNote, setReferenceNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMandis = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/nearby-mandis', {
        params: {
          state: state || undefined,
          district: district || undefined,
          village: village || undefined,
          pinCode: pinCode || undefined,
          crop: crop || undefined,
        },
      });
      setMandis(data.mandis || []);
      setReferenceNote(data.referenceNote || '');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to locate nearby mandis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMandis();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStateChange = (newState) => {
    setState(newState);
    setDistrict((INDIAN_STATES_DISTRICTS[newState] || [''])[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchMandis();
  };

  const districts = INDIAN_STATES_DISTRICTS[state] || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900">Nearby Mandi Finder</h1>
          <p className="text-sm text-slate-600">
            Find nearest agricultural markets by state, district, village, or PIN code and compare crop prices.
          </p>
        </div>
        <DataSourceBadge type="sample_dataset" label="Directory + Sample Prices" />
      </div>

      <form onSubmit={handleSubmit} className="card-surface p-5">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div>
            <label className="input-label">State</label>
            <select className="input-field" value={state} onChange={(e) => handleStateChange(e.target.value)}>
              <option value="">All States</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">District</label>
            <select className="input-field" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">Any District</option>
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="input-label">Village / Town</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Jagraon"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
            />
          </div>

          <div>
            <label className="input-label">PIN Code</label>
            <input
              type="text"
              maxLength={6}
              className="input-field"
              placeholder="e.g. 141001"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          <div>
            <label className="input-label">Compare Crop Price</label>
            <select className="input-field" value={crop} onChange={(e) => setCrop(e.target.value)}>
              {COMMON_COMMODITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button type="submit" className="btn-primary w-full py-2.5">
              <Search className="h-4 w-4" />
              Search Mandis
            </button>
          </div>
        </div>
      </form>

      {referenceNote && (
        <p className="rounded-xl border border-emerald-200 bg-agri-50 px-4 py-2.5 text-xs font-medium text-forest-800">
          {referenceNote}
        </p>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="card-surface p-10 text-center text-sm text-slate-500">Searching nearby mandis...</div>
      ) : mandis.length === 0 ? (
        <div className="card-surface p-10 text-center text-sm text-slate-500">
          No mandis matched your query. Try selecting “All States”.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {mandis.map((m, idx) => (
            <div key={m._id} className="card-surface flex flex-col justify-between p-5 transition hover:shadow-md">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {idx === 0 && (
                        <span className="rounded-full bg-agri-500 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                          Nearest Match
                        </span>
                      )}
                      {m.sameDistrict && (
                        <span className="rounded-full bg-harvest-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                          Same District
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-lg font-extrabold text-forest-900">{m.name}</h3>
                    <p className="text-xs font-medium text-slate-500">Code: {m.code}</p>
                  </div>

                  {m.distanceKm !== null && (
                    <div className="rounded-xl bg-agri-50 px-3 py-1.5 text-right">
                      <p className="flex items-center justify-end gap-1 text-sm font-extrabold text-forest-800">
                        <Navigation className="h-3.5 w-3.5 text-agri-600" />
                        ~{m.distanceKm} km
                      </p>
                      <p className="text-[10px] text-slate-500">Est. straight-line</p>
                    </div>
                  )}
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-agri-600" />
                    <span>{m.address} • PIN {m.pinCode}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0 text-agri-600" />
                    <span>{m.contactPhone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-agri-600" />
                    <span>{m.operatingHours}</span>
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3">
                {m.cropPrice ? (
                  <div className="flex items-center justify-between rounded-xl bg-emerald-50/70 px-3.5 py-2.5">
                    <div>
                      <p className="text-xs font-bold text-forest-900">Latest {crop} Price</p>
                      <p className="text-[11px] text-slate-500">
                        Range: ₹{m.cropPrice.minPrice}–₹{m.cropPrice.maxPrice}/qtl
                      </p>
                    </div>
                    <p className="text-base font-extrabold text-agri-700">₹{m.cropPrice.modalPrice}/qtl</p>
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">
                    No recent {crop} quote recorded in this mandi. Major crops: {m.majorCommodities?.join(', ')}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
