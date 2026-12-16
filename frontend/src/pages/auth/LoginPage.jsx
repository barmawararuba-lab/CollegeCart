import { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, ArrowLeft, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { Badge } from '../../components/common/Badge';

export const LoginPage = ({ onNavigate }) => {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statusNotice, setStatusNotice] = useState(null);

  // Forgot password state
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotStatus, setForgotStatus] = useState(null);
  const [forgotLoading, setForgotLoading] = useState(false);

  // Validation
  const validateForm = () => {
    if (!email.trim()) {
      setError('Please enter your college email address.');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please provide a valid email format (e.g. student@college.edu).');
      return false;
    }
    if (!password) {
      setError('Please enter your password.');
      return false;
    }
    return true;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setStatusNotice(null);

    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await authService.login(email.trim(), password);
      login(res.user, res.token);
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your college credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    if (!forgotEmail.trim()) {
      setForgotStatus({ type: 'error', text: 'Please enter your registered college email.' });
      return;
    }
    setForgotLoading(true);
    setForgotStatus(null);
    try {
      const res = await authService.forgotPassword(forgotEmail.trim());
      setForgotStatus({
        type: 'success',
        text: res.message || 'If an active account matches that address, password reset instructions will be sent.'
      });
    } catch (err) {
      setForgotStatus({ type: 'error', text: err.message || 'Could not initiate password reset.' });
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F7EFE5] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-[#D8C3AE] shadow-sm overflow-hidden">

        {/* Left Side: Brand & Campus Community Showcase */}
        <div className="lg:col-span-5 bg-[#633D29] text-white p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('roles')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/80 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All account types</span>
            </button>

            <div className="pt-4">
              <div className="w-12 h-12 rounded-lg bg-[#321B12] border border-[#E8D5C1]/30 flex items-center justify-center text-white font-bold text-2xl mb-3">
                C
              </div>
              <h1 className="text-2xl font-bold tracking-tight">CollegeCart</h1>
              <p className="text-xs text-[#E8D5C1] font-medium mt-0.5">
                Official Student Marketplace
              </p>
            </div>

            <p className="text-xs text-white/85 leading-relaxed pt-2">
              Sign in to manage your campus textbook orders, communicate with second-hand sellers, and access automated locker pickup codes.
            </p>
          </div>

          {/* Campus Highlights */}
          <div className="space-y-3 pt-6 border-t border-white/15 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E8D5C1]" />
              </div>
              <span className="text-white/90">Verified Student Credentials</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5 text-[#E8D5C1]" />
              </div>
              <span className="text-white/90">Exclusive 15–60% Student Discounts</span>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#D8C3AE] mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#321B12]">Student Sign In</h2>
                <p className="text-xs text-[#633D29] mt-0.5">
                  Enter your university email to access your account.
                </p>
              </div>
              <Badge variant="primary">Campus Access</Badge>
            </div>

            {/* Error & Success Feedback */}
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-[#633D29]/10 border border-[#633D29]/20 text-[#633D29] text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {statusNotice && (
              <div className="mb-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{statusNotice.text}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1.5">
                  College Email Address *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="e.g. rahul.sharma@college.edu"
                    className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-3 py-2.5 focus:outline-hidden focus:border-[#633D29]"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-[#321B12]">
                    Password *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForgotPassword(!showForgotPassword);
                      setForgotEmail(email);
                    }}
                    className="text-[11px] font-semibold text-[#633D29] hover:underline cursor-pointer"
                  >
                    Forgot Password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="••••••••"
                    className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-10 py-2.5 focus:outline-hidden focus:border-[#633D29]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#633D29] hover:text-[#321B12] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-[#633D29] hover:bg-[#321B12] disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                {loading ? 'Validating credentials...' : 'Sign In to CollegeCart'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Forgot Password Section (Collapsible) */}
            {showForgotPassword && (
              <div className="mt-4 p-4 rounded-xl bg-[#F7EFE5] border border-[#D8C3AE] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-[#321B12]">Password Reset</h3>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(false)}
                    className="text-[11px] text-[#633D29] hover:underline"
                  >
                    Close
                  </button>
                </div>
                <p className="text-[11px] text-[#633D29]">
                  Submit your college email. If backend mail dispatch is configured, a password recovery link will be generated.
                </p>

                {forgotStatus && (
                  <div className={`p-2.5 rounded-lg text-[11px] ${
                    forgotStatus.type === 'success'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : 'bg-[#633D29]/10 text-[#633D29] border border-[#633D29]/20'
                  }`}>
                    {forgotStatus.text}
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="your.email@college.edu"
                    className="flex-1 bg-white border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-1.5 focus:outline-hidden focus:border-[#633D29]"
                  />
                  <button
                    type="button"
                    onClick={handleForgotPasswordSubmit}
                    disabled={forgotLoading}
                    className="bg-[#321B12] hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                  >
                    {forgotLoading ? 'Sending...' : 'Send Link'}
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Bottom Switch to Register */}
          <div className="pt-6 border-t border-[#D8C3AE] mt-6 flex items-center justify-between text-xs">
            <span className="text-[#633D29]">New to CollegeCart?</span>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('register')}
              className="font-bold text-[#633D29] hover:underline cursor-pointer"
            >
              Create Verified Student Account →
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
