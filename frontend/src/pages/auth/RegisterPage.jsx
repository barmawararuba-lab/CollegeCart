import { useState, useMemo } from 'react';
import {
  User, Mail, Lock, Eye, EyeOff, MapPin,
  BookOpen, ArrowLeft, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { Badge } from '../../components/common/Badge';
import { OFFICIAL_PICKUP_LOCATION } from '../../utils/pickupLocation.js';

export const RegisterPage = ({ onNavigate }) => {
  const { login } = useAuth();

  // Form Fields
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [email, setEmail] = useState('');
  const [major, setMajor] = useState('Computer Science & Engg');
  const [dormBlock, setDormBlock] = useState('Hostel 4, Room 204');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statusNotice, setStatusNotice] = useState(null);

  // College email domain validation
  const emailDomainValid = useMemo(() => {
    if (!email) return null;
    const lower = email.toLowerCase();
    return lower.includes('.edu') || lower.includes('.ac.in') || lower.includes('.edu.in') || lower.includes('@college.');
  }, [email]);

  // Password strength calculator
  const passwordStrength = useMemo(() => {
    if (!password) return { level: 0, text: 'Enter password', color: 'bg-slate-200' };
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;

    if (score <= 1) return { level: 1, text: 'Weak', color: 'bg-[#633D29]' };
    if (score === 2) return { level: 2, text: 'Fair', color: 'bg-amber-500' };
    if (score === 3) return { level: 3, text: 'Good', color: 'bg-[#633D29]' };
    return { level: 4, text: 'Strong', color: 'bg-emerald-600' };
  }, [password]);

  const validate = () => {
    if (!name.trim() || name.trim().length < 2) {
      setError('Please provide your full legal or college register name.');
      return false;
    }
    if (!studentId.trim()) {
      setError('Please enter your university Roll Number or Student ID.');
      return false;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid college email address.');
      return false;
    }
    if (!emailDomainValid) {
      setError('Use a college email that includes .edu, .edu.in, .ac.in, or @college.');
      return false;
    }
    if (!dormBlock.trim()) {
      setError('Please specify your hostel block or dorm room.');
      return false;
    }
    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Password and Confirm Password do not match.');
      return false;
    }
    return true;
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setStatusNotice(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const res = await authService.register({
        name: name.trim(),
        studentId: studentId.trim(),
        email: email.trim(),
        major,
        dormBlock: dormBlock.trim(),
        password
      });

      setStatusNotice({
        type: 'success',
        message: res.message || 'Account created successfully! Please sign in.'
      });

      onNavigate('login');
    } catch (err) {
      setError(err.message || 'Registration could not be completed.');
    } finally {
      setLoading(false);
    }
  };

  const fillSampleStudent = () => {
    setName('Priya Nair');
    setStudentId('2024EC210');
    setEmail('priya.nair@college.edu');
    setMajor('Electronics & Comm Engg');
    setDormBlock('Hostel 2, Room 318');
    setPassword('CampusPass@2026');
    setConfirmPassword('CampusPass@2026');
    setError(null);
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-[#F7EFE5] py-8 sm:py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-[#D8C3AE] shadow-sm overflow-hidden">

        {/* Left Side Banner */}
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
              <h1 className="text-2xl font-bold tracking-tight">Create Student Account</h1>
              <p className="text-xs text-[#E8D5C1] font-medium mt-0.5">
                Join Verified College Marketplace
              </p>
            </div>

            <p className="text-xs text-white/85 leading-relaxed pt-2">
              Registration connects your campus roll number and hostel location for automated locker pickup, fast peer trading, and 20-min room deliveries.
            </p>
          </div>

          <div className="space-y-3 pt-6 border-t border-white/15 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5 text-[#E8D5C1]" />
              </div>
              <span className="text-white/90">Institutional Email Authentication</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded-md bg-white/10 flex items-center justify-center shrink-0">
                <MapPin className="w-3.5 h-3.5 text-[#E8D5C1]" />
              </div>
              <span className="text-white/90">Pickup at the College Campus Main Entrance</span>
            </div>
          </div>
        </div>

        {/* Right Side Form */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#D8C3AE] mb-6">
              <div>
                <h2 className="text-xl font-bold text-[#321B12]">Student Registration</h2>
                <p className="text-xs text-[#633D29] mt-0.5">
                  Complete your student profile to activate campus ordering.
                </p>
              </div>
              <Badge variant="accent">New Student</Badge>
            </div>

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

            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">

              {/* Full Name & Student ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#321B12] mb-1">
                    Full Legal / Student Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Priya Nair"
                      className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#633D29]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#321B12] mb-1">
                    Roll Number / Student ID *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. 2024EC210"
                    className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29] font-mono"
                  />
                </div>
              </div>

              {/* College Email with domain validator */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-[#321B12]">
                    Institutional / College Email *
                  </label>
                  {email && (
                    <span className={`text-[10px] font-semibold ${
                      emailDomainValid ? 'text-emerald-700' : 'text-[#633D29]'
                    }`}>
                      {emailDomainValid ? '✓ Valid college domain (.edu / .ac.in)' : '⚠️ Prefer an official college domain'}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student.name@college.edu"
                    className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#633D29]"
                  />
                </div>
              </div>

              {/* Major & Dorm */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#321B12] mb-1">
                    Department / Major *
                  </label>
                  <div className="relative">
                    <BookOpen className="w-3.5 h-3.5 text-[#633D29] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      placeholder="Computer Science"
                      className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-8 pr-2.5 py-2 focus:outline-hidden focus:border-[#633D29]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#321B12] mb-1">
                    Dorm / Hostel & Room *
                  </label>
                  <div className="relative">
                    <MapPin className="w-3.5 h-3.5 text-[#633D29] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={dormBlock}
                      onChange={(e) => setDormBlock(e.target.value)}
                      placeholder="Hostel 2, Room 318"
                      className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-8 pr-2.5 py-2 focus:outline-hidden focus:border-[#633D29]"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-lg border border-[#D8C3AE] bg-[#FFFCF8] p-3">
                <p className="text-xs font-semibold text-[#321B12]">Regular order pickup: College Campus – Main Entrance</p>
                <p className="mt-1 text-xs text-[#715744]">{OFFICIAL_PICKUP_LOCATION}</p>
              </div>

              {/* Password & Confirm Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-[#321B12] mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 chars"
                      className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-9 py-2 focus:outline-hidden focus:border-[#633D29]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#633D29] hover:text-[#321B12] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#321B12] mb-1">
                    Confirm Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat password"
                      className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-9 py-2 focus:outline-hidden focus:border-[#633D29]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#633D29] hover:text-[#321B12] cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Strength Meter */}
              {password && (
                <div className="space-y-1 pt-1">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-[#633D29]">Strength:</span>
                    <span className="font-semibold text-[#321B12]">{passwordStrength.text}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 h-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-full rounded-full transition-colors ${
                          step <= passwordStrength.level ? passwordStrength.color : 'bg-[#D8C3AE]'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-2.5 px-4 bg-[#633D29] hover:bg-[#321B12] disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                {loading ? 'Creating student profile...' : 'Complete Registration'}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="mt-4 pt-3 border-t border-[#D8C3AE] flex justify-end">
              <button
                type="button"
                onClick={fillSampleStudent}
                className="text-xs font-semibold text-[#633D29] hover:underline"
              >
                Auto-fill Sample Student →
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#D8C3AE] mt-4 flex items-center justify-between text-xs">
            <span className="text-[#633D29]">Already registered?</span>
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('login')}
              className="font-bold text-[#633D29] hover:underline cursor-pointer"
            >
              Sign In to Your Account →
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
