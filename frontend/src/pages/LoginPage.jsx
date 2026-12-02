import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, Sprout } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (role) => {
    if (role === 'admin') {
      setEmail('admin@krishimitra.in');
      setPassword('Admin@123');
    } else {
      setEmail('farmer@krishimitra.in');
      setPassword('Farmer@123');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#F4FAF5] via-white to-[#E6F4E9] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-harvest-400">
              <Sprout className="h-6 w-6" />
            </div>
            <span className="text-2xl font-extrabold text-forest-900">KrishiMitra</span>
          </Link>
          <p className="mt-2 text-sm text-slate-600">Sign in to access your farming intelligence dashboard</p>
        </div>

        <div className="card-surface p-7 sm:p-8">
          <h1 className="text-xl font-bold text-forest-900">Farmer & Admin Login</h1>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="input-label">Email Address</label>
              <input
                type="email"
                required
                className="input-field"
                placeholder="farmer@krishimitra.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div>
              <label className="input-label">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  className="input-field pr-10"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Toggle password visibility"
                >
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Local testing credentials helper */}
          <div className="mt-6 rounded-xl border border-emerald-200 bg-agri-50 p-3.5">
            <p className="text-xs font-bold uppercase tracking-wider text-forest-800">
              Sample Credentials (Local Testing)
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemo('farmer')}
                className="rounded-lg border border-agri-500/30 bg-white px-2.5 py-1 text-xs font-semibold text-forest-800 hover:bg-agri-100"
              >
                Use Demo Farmer
              </button>
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="rounded-lg border border-amber-500/30 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-harvest-100"
              >
                Use Demo Admin
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to KrishiMitra?{' '}
            <Link to="/register" className="font-bold text-agri-600 hover:underline">
              Create Farmer Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
