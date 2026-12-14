import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { AuthLayout } from '../components/layout/AuthLayout';

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [name, setName]           = useState('');
  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [showPassword, setShowPw] = useState(false);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');

  /* Auth logic unchanged */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim())       { setError('Please enter your name.'); return; }
    if (!email.trim())      { setError('Please enter your email address.'); return; }
    if (password.length < 6){ setError('Password must be at least 6 characters.'); return; }
    try {
      setLoading(true);
      await register({ name, email, password });
      toast.success('Account created successfully!');
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="pc-page-in space-y-6">

        {/* Heading */}
        <div className="pc-fade-up space-y-1">
          <h1 className="text-2xl font-extrabold tracking-tight auth-text">Create your account 🚀</h1>
          <p className="text-sm auth-muted">Start crafting AI-powered proposals in minutes</p>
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

          {/* Full Name */}
          <div className="pc-fade-up pc-delay-1">
            <label htmlFor="reg-name" className="block text-xs font-semibold mb-1.5 auth-text">
              Full Name
            </label>
            <div className="relative">
              <UserIcon
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none auth-muted"
                aria-hidden="true"
              />
              <input
                id="reg-name"
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Alex Morgan"
                value={name}
                onChange={e => { setName(e.target.value); setError(''); }}
                required
                aria-required="true"
                className="pc-input auth-input w-full rounded-xl border pl-9 pr-4 py-2.5 text-sm placeholder-slate-400 transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div className="pc-fade-up pc-delay-2">
            <label htmlFor="reg-email" className="block text-xs font-semibold mb-1.5 auth-text">
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none auth-muted"
                aria-hidden="true"
              />
              <input
                id="reg-email"
                type="email"
                name="email"
                autoComplete="email"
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
          <div className="pc-fade-up pc-delay-3">
            <label htmlFor="reg-password" className="block text-xs font-semibold mb-1.5 auth-text">
              Password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none auth-muted"
                aria-hidden="true"
              />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="new-password"
                autoComplete="new-password"
                placeholder="Min. 6 characters"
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
            <p className="mt-1.5 text-xs auth-muted">Minimum 6 characters</p>
          </div>

          {/* Create Account button */}
          <div className="pc-fade-up pc-delay-4">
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
                  Creating account…
                </>
              ) : (
                <>Create Account <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </form>

        {/* Divider + Sign in link */}
        <div className="pc-fade-up pc-delay-5 space-y-3">
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t auth-divider" />
            <span className="text-xs auth-muted">or</span>
            <div className="flex-1 border-t auth-divider" />
          </div>

          <Link
            to="/login"
            className="pc-btn-secondary w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-sm font-semibold transition-colors"
          >
            Sign in to existing account
          </Link>
        </div>

      </div>
    </AuthLayout>
  );
};

export default Register;
