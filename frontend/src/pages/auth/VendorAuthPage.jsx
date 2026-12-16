import { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, Building2, Eye, EyeOff, Lock, Mail, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';

const inputClass = 'w-full rounded-lg border border-[#D8C3AE] bg-white py-2.5 pl-9 pr-3 text-sm text-[#321B12] outline-none focus:border-[#633D29]';

export const VendorAuthPage = ({ mode = 'login', onNavigate }) => {
  const { login } = useAuth();
  const isRegister = mode === 'register';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [shopDescription, setShopDescription] = useState('');
  const [shopAddress, setShopAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [governmentIdType, setGovernmentIdType] = useState('');
  const [governmentId, setGovernmentId] = useState(null);
  const [businessProof, setBusinessProof] = useState(null);
  const [shopPhoto, setShopPhoto] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const strength = useMemo(() => {
    if (!password) return null;
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    if (score <= 1) return { label: 'Weak', width: '25%', color: 'bg-[#633D29]' };
    if (score === 2) return { label: 'Fair', width: '50%', color: 'bg-amber-500' };
    if (score === 3) return { label: 'Good', width: '75%', color: 'bg-[#633D29]' };
    return { label: 'Strong', width: '100%', color: 'bg-emerald-600' };
  }, [password]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailOk) {
      setError('Enter a valid vendor email address.');
      return;
    }
    if (isRegister && password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }
    if (isRegister) {
      if (businessName.trim().length < 2 || contactName.trim().length < 2) {
        setError('Enter the store name and a contact name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Password and confirm password do not match.');
        return;
      }
      if (!governmentIdType || !governmentId || !businessProof || !shopPhoto) {
        setError('Choose an ID type and upload your government photo ID, business proof, and shop photo.');
        return;
      }
    }

    setLoading(true);

try {
  if (isRegister) {
    await authService.registerVendor({
      email: email.trim(),
      password,
      businessName: businessName.trim(),
      contactName: contactName.trim(),
      phone: phone.trim(),
      shopDescription: shopDescription.trim(),
      shopAddress: shopAddress.trim(),
      gstNumber: gstNumber.trim() || null,
      governmentIdType,
      governmentId,
      businessProof,
      shopPhoto,
    });

    setError(null);
    onNavigate('vendor-login');
    return;
  }

  const result = await authService.authenticate(
    email.trim(),
    password,
    { expectedRole: 'vendor' }
  );

  login(result.user, result.token);
} catch (err) {
  setError(err.message || 'Vendor authentication failed.');
} finally {
  setLoading(false);
}
};

  return (
    <div className="bg-[#F7EFE5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-[#D8C3AE] bg-white shadow-sm lg:grid-cols-5">
        <div className="bg-[#633D29] p-6 text-white lg:col-span-2 sm:p-8">
          <button type="button" onClick={() => onNavigate('roles')} className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/85 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" />
            All account types
          </button>
          <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8D5C1] text-[#321B12]">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold">{isRegister ? 'Apply as a vendor' : 'Vendor sign in'}</h1>
          <p className="mt-3 text-sm leading-relaxed text-white/85">
            Store tools open only when the server confirms an approved vendor account. A pending application stays on the approval screen.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-8 lg:col-span-3">
          <div>
            <h2 className="text-xl font-bold text-[#321B12]">{isRegister ? 'Vendor application' : 'Vendor account'}</h2>
            <p className="mt-1 text-sm text-[#633D29]">Use the email and password issued for the store.</p>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-[#633D29]/20 bg-[#633D29]/10 p-3 text-sm text-[#633D29]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {isRegister && (
            <>
              <label className="block text-sm font-semibold">
                Business / store name
                <span className="relative mt-1.5 block">
                  <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#633D29]" />
                  <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputClass} placeholder="North Campus Books" />
                </span>
              </label>
              <label className="block text-sm font-semibold">
                Contact name
                <span className="relative mt-1.5 block">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#633D29]" />
                  <input value={contactName} onChange={(e) => setContactName(e.target.value)} className={inputClass} placeholder="Store manager" />
                </span>
              </label>
              <label className="block text-sm font-semibold">
                Phone
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5 text-sm outline-none focus:border-[#633D29]"
                  placeholder="Optional"
                />
              </label>
              <label className="block text-sm font-semibold">Shop description<textarea value={shopDescription} onChange={(e) => setShopDescription(e.target.value)} maxLength={500} rows={3} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5 text-sm" /></label>
              <label className="block text-sm font-semibold">Business address<input required value={shopAddress} onChange={(e) => setShopAddress(e.target.value)} maxLength={200} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5 text-sm" /></label>
              <label className="block text-sm font-semibold">GST number (optional, if applicable)<input value={gstNumber} onChange={(e) => setGstNumber(e.target.value)} maxLength={15} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5 text-sm" /></label>
              <label className="block text-sm font-semibold">Government photo ID type<select required value={governmentIdType} onChange={(e) => setGovernmentIdType(e.target.value)} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5 text-sm"><option value="">Select ID type</option><option value="PASSPORT">Passport</option><option value="DRIVING_LICENSE">Driving license</option><option value="NATIONAL_ID">National ID</option><option value="OTHER_GOVERNMENT_ID">Other government photo ID</option></select></label>
              {[['governmentId', 'Government photo ID image', governmentId, setGovernmentId], ['businessProof', 'Business proof (PDF or image)', businessProof, setBusinessProof], ['shopPhoto', 'Shop photo (image)', shopPhoto, setShopPhoto]].map(([key, label, file, setter]) => <label key={key} className="block text-sm font-semibold">{label} <span className="text-[#9C4A32]">Required</span><input required type="file" accept={key === 'shopPhoto' || key === 'governmentId' ? 'image/jpeg,image/png,image/webp,image/gif' : 'application/pdf,image/jpeg,image/png,image/webp,image/gif'} onChange={(e) => setter(e.target.files?.[0] || null)} className="mt-1.5 block w-full text-sm" />{file && <span className="mt-1 block break-all text-xs font-normal text-[#633D29]">{file.name}</span>}</label>)}
            </>
          )}

          <label className="block text-sm font-semibold">
            Vendor email
            <span className="relative mt-1.5 block">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#633D29]" />
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} placeholder="store@collegecart.campus" />
            </span>
          </label>

          <label className="block text-sm font-semibold">
            Password
            <span className="relative mt-1.5 block">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#633D29]" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#D8C3AE] py-2.5 pl-9 pr-10 text-sm outline-none focus:border-[#633D29]"
              />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#633D29]" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </span>
          </label>

          {isRegister && strength && (
            <div>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-[#633D29]">Password strength</span>
                <span className="font-semibold">{strength.label}</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#D8C3AE]">
                <div className={`h-full rounded-full ${strength.color}`} style={{ width: strength.width }} />
              </div>
            </div>
          )}

          {isRegister && (
            <label className="block text-sm font-semibold">
              Confirm password
              <span className="relative mt-1.5 block">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#633D29]" />
                <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={inputClass} />
              </span>
            </label>
          )}

          <button type="submit" disabled={loading} className="w-full rounded-xl bg-[#633D29] py-3 text-sm font-bold text-white hover:bg-[#321B12] disabled:opacity-60">
            {loading ? 'Contacting the server...' : isRegister ? 'Submit vendor application' : 'Sign in as vendor'}
          </button>

          <p className="text-sm text-[#633D29]">
            {isRegister ? 'Already applied?' : 'Need to apply?'}{' '}
            <button type="button" onClick={() => onNavigate(isRegister ? 'vendor-login' : 'vendor-register')} className="font-bold text-[#633D29] hover:underline">
              {isRegister ? 'Vendor sign in' : 'Vendor registration'}
            </button>
          </p>
          {!isRegister && <button type="button" onClick={() => onNavigate('forgot-password')} className="text-sm font-semibold text-[#633D29] underline">Forgot password?</button>}
        </form>
      </div>
    </div>
  );
};
