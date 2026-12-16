import { useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export const AdminLoginPage = ({ onNavigate }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter the admin email address.');
      return;
    }
    if (!password) {
      setError('Enter the admin password.');
      return;
    }
    setLoading(true);
    try {
      const result = await authService.authenticate(email.trim(), password, { expectedRole: 'admin' });
      login(result.user, result.token);
    } catch (err) {
      setError(err.message || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7EFE5] px-4 py-10 sm:px-6">
      <section className="w-full max-w-md rounded-2xl border border-[#D8C3AE] bg-[#FFFCF8] p-6 shadow-[0_20px_60px_rgba(50,27,18,0.10)] sm:p-9">
        <button type="button" onClick={() => onNavigate('roles')} className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#633D29] transition hover:text-[#321B12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#956B4F] focus-visible:ring-offset-4">
          <ArrowLeft className="h-4 w-4" /> Back to account types
        </button>

        <div className="mt-8 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#321B12] text-xl font-extrabold text-[#F7EFE5] shadow-sm">C</span>
          <div>
            <p className="text-lg font-bold tracking-tight text-[#321B12]">CollegeCart</p>
            <p className="text-xs font-medium text-[#80604D]">Administrator access</p>
          </div>
        </div>

        <div className="mt-8 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#D8C3AE] bg-[#F7EFE5] text-[#633D29]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#321B12]">Admin sign in</h1>
            <p className="mt-1 text-sm text-[#80604D]">Sign in with your administrator account.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
          {error && (
            <div id="admin-login-error" role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <label className="block text-sm font-semibold text-[#321B12]">
            Admin email
            <span className="relative mt-2 block">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#80604D]" aria-hidden="true" />
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(null); }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'admin-login-error' : undefined}
                className="w-full rounded-xl border border-[#CDB7A2] bg-white py-3 pl-10 pr-3 text-sm text-[#321B12] outline-none transition placeholder:text-[#A28B77] hover:border-[#956B4F] focus:border-[#633D29] focus:ring-4 focus:ring-[#633D29]/10"
                placeholder="name@college.edu"
              />
            </span>
          </label>

          <label className="block text-sm font-semibold text-[#321B12]">
            Password
            <span className="relative mt-2 block">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#80604D]" aria-hidden="true" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(null); }}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? 'admin-login-error' : undefined}
                className="w-full rounded-xl border border-[#CDB7A2] bg-white py-3 pl-10 pr-12 text-sm text-[#321B12] outline-none transition placeholder:text-[#A28B77] hover:border-[#956B4F] focus:border-[#633D29] focus:ring-4 focus:ring-[#633D29]/10"
                placeholder="Enter your password"
              />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword((value) => !value)} className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[#633D29] transition hover:bg-[#F7EFE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#956B4F]">
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
          </label>

          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#633D29] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#321B12] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#633D29]/25 disabled:cursor-wait disabled:opacity-60">
            {loading ? 'Signing in…' : 'Sign in as admin'}
          </button>
        </form>
        <button type="button" onClick={() => onNavigate('forgot-password')} className="mt-4 text-sm font-semibold text-[#633D29] underline">Forgot password?</button>
      </section>
    </div>
  );
};
