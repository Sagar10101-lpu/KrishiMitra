import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sprout, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { INDIAN_STATES_DISTRICTS, SOIL_TYPES } from '../constants/indiaLocations';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const states = Object.keys(INDIAN_STATES_DISTRICTS);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mobileNumber: '',
    password: '',
    state: 'Punjab',
    district: 'Ludhiana',
    village: '',
    pinCode: '',
    landAreaAcres: '2.5',
    primarySoilType: 'Alluvial',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const districts = INDIAN_STATES_DISTRICTS[form.state] || [];

  const handleStateChange = (newState) => {
    const firstDistrict = (INDIAN_STATES_DISTRICTS[newState] || [''])[0];
    setForm((prev) => ({ ...prev, state: newState, district: firstDistrict }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^[6-9]\d{9}$/.test(form.mobileNumber.trim())) {
      setError('Please enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        ...form,
        landAreaAcres: Number(form.landAreaAcres) || 2.5,
      });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#F4FAF5] via-white to-[#E6F4E9] px-4 py-10">
      <div className="w-full max-w-2xl">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-harvest-400">
              <Sprout className="h-6 w-6" />
            </div>
            <span className="text-2xl font-extrabold text-forest-900">KrishiMitra</span>
          </Link>
          <p className="mt-2 text-sm text-slate-600">Register your farm profile for AI crop & mandi insights</p>
        </div>

        <div className="card-surface p-7 sm:p-8">
          <h1 className="text-xl font-bold text-forest-900">Farmer Registration</h1>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="input-label">Full Name *</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="e.g. Rajesh Kumar"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Email Address *</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="rajesh@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Mobile Number *</label>
              <input
                type="tel"
                required
                maxLength={10}
                className="input-field"
                placeholder="10-digit mobile number"
                value={form.mobileNumber}
                onChange={(e) => setForm({ ...form, mobileNumber: e.target.value.replace(/\D/g, '') })}
              />
            </div>

            <div>
              <label className="input-label">Password *</label>
              <input
                type="password"
                required
                minLength={6}
                className="input-field"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">State *</label>
              <select
                className="input-field"
                value={form.state}
                onChange={(e) => handleStateChange(e.target.value)}
              >
                {states.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">District *</label>
              <select
                className="input-field"
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
              >
                {districts.map((dist) => (
                  <option key={dist} value={dist}>{dist}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="input-label">Village *</label>
              <input
                type="text"
                required
                className="input-field"
                placeholder="Enter your village name"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">PIN Code (Optional)</label>
              <input
                type="text"
                maxLength={6}
                className="input-field"
                placeholder="e.g. 141001"
                value={form.pinCode}
                onChange={(e) => setForm({ ...form, pinCode: e.target.value.replace(/\D/g, '') })}
              />
            </div>

            <div>
              <label className="input-label">Land Area (Acres)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                className="input-field"
                value={form.landAreaAcres}
                onChange={(e) => setForm({ ...form, landAreaAcres: e.target.value })}
              />
            </div>

            <div>
              <label className="input-label">Primary Soil Type</label>
              <select
                className="input-field"
                value={form.primarySoilType}
                onChange={(e) => setForm({ ...form, primarySoilType: e.target.value })}
              >
                {SOIL_TYPES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2 mt-2">
              <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Creating Account...' : 'Register & Open Dashboard'}
              </button>
            </div>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-agri-600 hover:underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
