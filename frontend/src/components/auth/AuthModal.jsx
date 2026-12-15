import { useState, useEffect } from 'react';
import { X, ShieldCheck, Mail, Lock, User, BookOpen, MapPin, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

export const AuthModal = ({ isOpen, onClose }) => {
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('rahul.sharma@college.edu');
  const [password, setPassword] = useState('student123');
  const [name, setName] = useState('Rahul Sharma');
  const [studentId, setStudentId] = useState('2024BTECH104');
  const [major, setMajor] = useState('Computer Science & Engg');
  const [campusHub, setCampusHub] = useState('North Campus Hub');
  const [dormBlock, setDormBlock] = useState('Hostel 4, Room 204');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await authService.login(email, password);
      login(res.user, res.token);
      setMessage({ type: 'success', text: `Welcome back, ${res.user.name}!` });
      setTimeout(() => {
        setMessage(null);
        onClose();
      }, 1000);
    } catch {
      setMessage({ type: 'error', text: 'Invalid campus credentials.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      const res = await authService.register({
        name,
        email,
        studentId,
        major,
        campusHub,
        dormBlock
      });
      login(res.user, res.token);
      setMessage({ type: 'success', text: 'Student account created and verified!' });
      setTimeout(() => {
        setMessage(null);
        onClose();
      }, 1200);
    } catch {
      setMessage({ type: 'error', text: 'Registration could not be completed.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60  animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl border border-[#D8C3AE] shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-[#633D29] hover:text-[#321B12] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center pb-4">
          <div className="w-10 h-10 rounded-xl bg-[#633D29] text-white font-bold text-lg mx-auto flex items-center justify-center shadow-xs mb-2">
            C
          </div>
          <h2 className="text-xl font-bold text-[#321B12]">CollegeCart Student Access</h2>
          <p className="text-xs text-[#633D29] mt-0.5">
            Log in with your university credentials or create a verified account.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-[#F7EFE5] border border-[#D8C3AE] p-1 rounded-xl mb-4">
          <button
            type="button"
            onClick={() => setActiveTab('login')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'login' ? 'bg-white text-[#321B12] shadow-xs' : 'text-[#633D29]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('register')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'register' ? 'bg-white text-[#321B12] shadow-xs' : 'text-[#633D29]'
            }`}
          >
            Register Student
          </button>
        </div>

        {message && (
          <div
            className={`p-3 rounded-lg text-xs font-medium mb-4 flex items-center gap-2 ${
              message.type === 'success'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {message.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            <span>{message.text}</span>
          </div>
        )}

        {activeTab === 'login' ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                College Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#633D29]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#633D29]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#633D29]">
              <span className="flex items-center gap-1 text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> Instant Campus Auth
              </span>
              <button
                type="button"
                onClick={() => {
                  setEmail('rahul.sharma@college.edu');
                  setPassword('student123');
                }}
                className="text-[#633D29] hover:underline font-semibold"
              >
                Auto-fill Demo
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#633D29] hover:bg-[#321B12] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs mt-2"
            >
              {loading ? 'Authenticating...' : 'Sign In to Campus Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegisterSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                Full Name *
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ananya Verma"
                  className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#633D29]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                College Email (.edu or campus domain) *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#633D29] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ananya.v@college.edu"
                  className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-9 pr-3 py-2 focus:outline-hidden focus:border-[#633D29]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  Roll / Student ID *
                </label>
                <input
                  type="text"
                  required
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="2025CS109"
                  className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  Major / Branch *
                </label>
                <div className="relative">
                  <BookOpen className="w-3.5 h-3.5 text-[#633D29] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    placeholder="Mechanical Engg"
                    className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-8 pr-2.5 py-2 focus:outline-hidden focus:border-[#633D29]"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  Primary Hub
                </label>
                <select
                  value={campusHub}
                  onChange={(e) => setCampusHub(e.target.value)}
                  className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs font-medium text-[#321B12] rounded-lg px-2.5 py-2 focus:outline-hidden focus:border-[#633D29]"
                >
                  <option value="North Campus Hub">North Campus Hub</option>
                  <option value="South Quad Kiosk">South Quad Kiosk</option>
                  <option value="Engineering Block">Engineering Block</option>
                  <option value="Central Library">Central Library</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#321B12] mb-1">
                  Hostel / Room
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-[#633D29] absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={dormBlock}
                    onChange={(e) => setDormBlock(e.target.value)}
                    placeholder="Hostel 2, Room 104"
                    className="w-full bg-[#F7EFE5] border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg pl-8 pr-2.5 py-2 focus:outline-hidden focus:border-[#633D29]"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-[#633D29] hover:bg-[#321B12] text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer shadow-xs mt-2"
            >
              {loading ? 'Creating Account...' : 'Complete Student Verification'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
