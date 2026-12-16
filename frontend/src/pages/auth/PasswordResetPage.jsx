import { useState } from 'react'
import { authService } from '../../services/authService'

export function PasswordResetPage({ onNavigate }) {
  const token = new URLSearchParams(window.location.hash.replace(/^#/, '')).get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault(); setError(''); setMessage('')
    if (!token) { setError('This reset link is invalid or expired. Request a new one.'); return }
    if (password.length < 8 || password.length > 64) { setError('Password must be between 8 and 64 characters.'); return }
    if (password !== confirm) { setError('The passwords do not match.'); return }
    setBusy(true)
    try {
      const result = await authService.resetPassword(token, password)
      window.history.replaceState({}, '', '/reset-password')
      setMessage(result.message || 'Password reset. You can now sign in.')
    } catch (failure) { setError(failure.message || 'This reset link is invalid or expired.') }
    finally { setBusy(false) }
  }

  return <div className="min-h-[calc(100vh-5rem)] bg-[#F7EFE5] px-4 py-12"><form onSubmit={submit} className="mx-auto max-w-lg space-y-4 rounded-3xl border border-[#D8C3AE] bg-white p-6 shadow-sm sm:p-8">
    <h1 className="text-2xl font-extrabold text-[#321B12]">Reset your password</h1>
    <p className="text-sm text-[#633D29]">Choose a new password for your CollegeCart account.</p>
    {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {message && <p role="status" className="rounded-lg bg-[#F7EFE5] p-3 text-sm text-[#321B12]">{message}</p>}
    <label className="block text-sm font-semibold">New password<input required minLength={8} maxLength={64} type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5" /></label>
    <label className="block text-sm font-semibold">Confirm new password<input required minLength={8} maxLength={64} type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} className="mt-1.5 w-full rounded-lg border border-[#D8C3AE] px-3 py-2.5" /></label>
    <button disabled={busy || Boolean(message)} className="w-full rounded-xl bg-[#633D29] py-3 font-bold text-white disabled:opacity-60">{busy ? 'Resetting…' : 'Set new password'}</button>
    <button type="button" onClick={() => onNavigate('login')} className="w-full text-sm font-semibold text-[#633D29] underline">Return to sign in</button>
  </form></div>
}
