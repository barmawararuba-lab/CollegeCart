import { useState } from 'react'
import { authService } from '../../services/authService'

export function ForgotPasswordPage({ onNavigate }) {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('')
    try { const result = await authService.forgotPassword(email.trim()); setMessage(result.message) }
    catch (failure) { setError(failure.message || 'Password reset is unavailable right now.') }
    finally { setBusy(false) }
  }
  return <div className="min-h-[calc(100vh-5rem)] bg-[#F7EFE5] px-4 py-12"><form onSubmit={submit} className="mx-auto max-w-lg space-y-4 rounded-3xl border border-[#D8C3AE] bg-white p-6 shadow-sm sm:p-8">
    <h1 className="text-2xl font-extrabold text-[#321B12]">Forgot password?</h1>
    <p className="text-sm text-[#633D29]">Enter your account email. If an active account matches, we will send a secure reset link.</p>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {message && <p role="status" className="rounded-lg bg-[#F7EFE5] p-3 text-sm text-[#321B12]">{message}</p>}
    <label className="block text-sm font-semibold">Account email<input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5" /></label>
    <button disabled={busy} className="w-full rounded-xl bg-[#633D29] py-3 font-bold text-white disabled:opacity-60">{busy ? 'Sending…' : 'Send reset link'}</button>
    <button type="button" onClick={() => onNavigate('login')} className="w-full text-sm font-semibold text-[#633D29] underline">Return to sign in</button>
  </form></div>
}
