import { useState } from 'react';
import { BookmarkCheck, BookmarkPlus, Droplets, Loader2, Sprout, Timer } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { INDIAN_STATES_DISTRICTS, SEASONS, SOIL_TYPES } from '../constants/indiaLocations';
import DataSourceBadge from '../components/DataSourceBadge';
import DisclaimerBanner from '../components/DisclaimerBanner';

export default function CropRecommendationPage() {
  const { user } = useAuth();
  const states = Object.keys(INDIAN_STATES_DISTRICTS);

  const [form, setForm] = useState({
    state: user?.state && INDIAN_STATES_DISTRICTS[user.state] ? user.state : 'Punjab',
    district: user?.district || 'Ludhiana',
    soilType: user?.primarySoilType || 'Alluvial',
    season: 'Rabi',
    landArea: user?.landAreaAcres || 4,
    ph: 6.8,
    nitrogen: 95,
    phosphorus: 48,
    potassium: 42,
    rainfall: 72,
    temperature: 19,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [savedSet, setSavedSet] = useState(new Set());
  const [saveMessage, setSaveMessage] = useState('');

  const districts = INDIAN_STATES_DISTRICTS[form.state] || [form.district];

  const handleStateChange = (newState) => {
    const firstDist = (INDIAN_STATES_DISTRICTS[newState] || [''])[0];
    setForm((prev) => ({ ...prev, state: newState, district: firstDist }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaveMessage('');
    setLoading(true);
    try {
      const { data } = await api.post('/recommendations', {
        ...form,
        landArea: Number(form.landArea),
        ph: Number(form.ph),
        nitrogen: Number(form.nitrogen),
        phosphorus: Number(form.phosphorus),
        potassium: Number(form.potassium),
        rainfall: Number(form.rainfall),
        temperature: Number(form.temperature),
      });
      setResult(data.recommendation);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate crop recommendations. Ensure ML service is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCrop = async (crop) => {
    try {
      await api.post('/saved/crops', {
        cropName: crop.cropName,
        suitabilityScore: crop.suitabilityScore,
        expectedSeason: crop.expectedSeason,
        estimatedDuration: crop.estimatedDuration,
        waterRequirement: crop.waterRequirement,
        estimatedYield: crop.estimatedYield,
        recommendationId: result?._id,
      });
      setSavedSet((prev) => new Set([...prev, crop.cropName]));
      setSaveMessage(`${crop.cropName} saved to your crop list.`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save crop.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-forest-900">AI Crop Recommendation</h1>
          <p className="text-sm text-slate-600">
            Enter soil nutrients, climate conditions, and farm details to get the top 5 suitable crops.
          </p>
        </div>
        <DataSourceBadge type="ml_estimate" label="Random Forest Classifier" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <form onSubmit={handleSubmit} className="card-surface p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-forest-900">Soil & Climate Parameters</h2>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="input-label">State</label>
              <select className="input-field" value={form.state} onChange={(e) => handleStateChange(e.target.value)}>
                {states.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">District</label>
              <select className="input-field" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })}>
                {districts.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Soil Type</label>
              <select className="input-field" value={form.soilType} onChange={(e) => setForm({ ...form, soilType: e.target.value })}>
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Season</label>
              <select className="input-field" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value })}>
                {SEASONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Land Area (Acres)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                className="input-field"
                value={form.landArea}
                onChange={(e) => setForm({ ...form, landArea: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Soil pH (3.0 – 10.5)</label>
              <input
                type="number"
                step="0.1"
                min="3"
                max="10.5"
                required
                className="input-field"
                value={form.ph}
                onChange={(e) => setForm({ ...form, ph: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Nitrogen (N kg/ha)</label>
              <input
                type="number"
                min="0"
                max="500"
                required
                className="input-field"
                value={form.nitrogen}
                onChange={(e) => setForm({ ...form, nitrogen: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Phosphorus (P kg/ha)</label>
              <input
                type="number"
                min="0"
                max="500"
                required
                className="input-field"
                value={form.phosphorus}
                onChange={(e) => setForm({ ...form, phosphorus: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Potassium (K kg/ha)</label>
              <input
                type="number"
                min="0"
                max="500"
                required
                className="input-field"
                value={form.potassium}
                onChange={(e) => setForm({ ...form, potassium: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Avg Rainfall (mm)</label>
              <input
                type="number"
                min="0"
                max="5000"
                required
                className="input-field"
                value={form.rainfall}
                onChange={(e) => setForm({ ...form, rainfall: e.target.value })}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="input-label">Temperature (°C)</label>
              <input
                type="number"
                step="0.5"
                min="-5"
                max="55"
                required
                className="input-field"
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: e.target.value })}
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary mt-6 w-full py-3">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing Soil & Climate...
              </>
            ) : (
              <>
                <Sprout className="h-4 w-4" />
                Get Top 5 Crop Recommendations
              </>
            )}
          </button>
        </form>

        {/* Results */}
        <div className="space-y-4 lg:col-span-7">
          {saveMessage && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
              {saveMessage}
            </div>
          )}

          {!result && !loading && (
            <div className="card-surface flex min-h-[420px] flex-col items-center justify-center p-8 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-agri-50 text-agri-600">
                <Sprout className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-forest-900">Ready to Analyze Your Field</h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Submit your soil NPK, pH, seasonal rainfall, and temperature values on the left to view the top 5
                ML-recommended crops along with agronomic reasoning.
              </p>
            </div>
          )}

          {result && (
            <>
              <DisclaimerBanner
                title="ML Estimate Disclaimer"
                message={result.disclaimer}
              />

              <div className="space-y-4">
                {result.recommendations.map((crop, idx) => {
                  const isSaved = savedSet.has(crop.cropName);
                  return (
                    <div key={crop.cropName} className="card-surface p-5 transition hover:shadow-md">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest-800 text-sm font-extrabold text-harvest-400">
                            #{idx + 1}
                          </span>
                          <div>
                            <h3 className="text-lg font-extrabold text-forest-900">{crop.cropName}</h3>
                            <p className="text-xs text-slate-500">
                              Season: <span className="font-semibold text-slate-700">{crop.expectedSeason}</span> • Est. Yield:{' '}
                              <span className="font-semibold text-slate-700">{crop.estimatedYield}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="rounded-full bg-agri-100 px-3 py-1 text-xs font-bold text-forest-800">
                            Suitability: {crop.suitabilityScore}%
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSaveCrop(crop)}
                            disabled={isSaved}
                            className={isSaved ? 'btn-secondary py-1.5 text-xs' : 'btn-primary py-1.5 text-xs'}
                          >
                            {isSaved ? <BookmarkCheck className="h-3.5 w-3.5" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                            {isSaved ? 'Saved' : 'Save Crop'}
                          </button>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                          <Timer className="h-3.5 w-3.5 text-agri-600" />
                          Duration: {crop.estimatedDuration}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1">
                          <Droplets className="h-3.5 w-3.5 text-blue-600" />
                          Water: {crop.waterRequirement}
                        </span>
                      </div>

                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Why {crop.cropName} is recommended
                        </p>
                        <ul className="mt-1.5 space-y-1 text-sm text-slate-700">
                          {crop.reasons.map((r, rIdx) => (
                            <li key={rIdx} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-agri-500" />
                              <span>{r}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
