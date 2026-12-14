import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/layout/AuthLayout';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [showPassword, setShowPw]   = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  /* Auth logic unchanged */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Please enter your email and password.'); return; }
    try {
      setLoading(true);
      await login({ email, password });
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="pc-page-in space-y-6">

        {/* Heading */}
        <div className="pc-fade-up space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight auth-text">Welcome back 👋</h1>
          <p className="text-sm auth-muted">Sign in to generate tailored, winning client proposals</p>
        </div>

        {/* Error banner */}
        {error && (
          <div
            className="pc-fade-up flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-500" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>

          {/* Email */}
          <div className="pc-fade-up pc-delay-1">
            <label htmlFor="login-email" className="block text-xs font-semibold mb-1.5 auth-text">
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none auth-muted"
                aria-hidden="true"
              />
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="username"
                placeholder="you@company.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(''); }}
                required
                aria-required="true"
                className="pc-input auth-input w-full rounded-xl border pl-9 pr-4 py-2.5 text-sm placeholder-slate-400 transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div className="pc-fade-up pc-delay-2">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold auth-text">
                Password
              </label>
              <button
                type="button"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 hover:underline transition-colors"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none auth-muted"
                aria-hidden="true"
              />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                required
                aria-required="true"
                className="pc-input auth-input w-full rounded-xl border pl-9 pr-10 py-2.5 text-sm placeholder-slate-400 transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPw(v => !v)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 auth-muted hover:text-slate-700 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember me */}
          <div className="pc-fade-up pc-delay-2 flex items-center gap-2">
            <input
              id="remember-me"
              type="checkbox"
              checked={rememberMe}
              onChange={e => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
            />
            <label htmlFor="remember-me" className="text-xs auth-muted cursor-pointer select-none">
              Remember me for 30 days
            </label>
          </div>

          {/* Sign In button */}
          <div className="pc-fade-up pc-delay-3">
            <button
              type="submit"
              disabled={loading}
              aria-busy={loading}
              className="pc-btn-primary w-full flex items-center justify-center gap-2 py-3 px-5 rounded-xl text-sm font-bold text-white disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Signing in…
                </>
              ) : (
                <>Sign In <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </form>

        {/* Divider + Register link */}
        <div className="pc-fade-up pc-delay-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t auth-divider" />
            <span className="text-xs auth-muted">or</span>
            <div className="flex-1 border-t auth-divider" />
          </div>

          <Link
            to="/register"
            className="pc-btn-secondary w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-semibold transition-colors"
          >
            Create a free account
          </Link>
        </div>

      </div>
    </AuthLayout>
  );
};

export default Login;
