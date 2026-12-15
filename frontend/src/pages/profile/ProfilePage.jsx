import { useState } from 'react';
import { BookOpen, Check, LogOut, MapPin, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { OFFICIAL_PICKUP_LOCATION } from '../../utils/pickupLocation.js';

export const ProfilePage = ({ onOpenAuth, onNavigateOrders }) => {
  const { user, login, logout } = useAuth();
  const [dormBlock, setDormBlock] = useState(user?.dormBlock || '');
  const [major, setMajor] = useState(user?.major || '');
  const [isSaved, setIsSaved] = useState(false);
  const save = (event) => {
    event.preventDefault();
    login({ ...user, dormBlock, major });
    setIsSaved(true);
    window.setTimeout(() => setIsSaved(false), 2000);
  };

  return <main className="mx-auto min-h-[70vh] w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
    <header className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-[#D8C3AE] pb-5"><div><h1 className="text-2xl font-bold text-[#321B12] sm:text-3xl">Your account</h1><p className="mt-1 text-sm text-[#715744]">Review your account details and campus pickup point.</p></div>{user?.isLoggedIn ? <button type="button" onClick={logout} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#D8C3AE] bg-white px-4 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]"><LogOut className="h-4 w-4" />Sign out</button> : <button type="button" onClick={onOpenAuth} className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#633D29] px-4 text-sm font-semibold text-white hover:bg-[#321B12]"><User className="h-4 w-4" />Sign in</button>}</header>
    <div className="grid gap-5 md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
      <section className="rounded-xl border border-[#D8C3AE] bg-white p-5"><div className="grid h-14 w-14 place-items-center rounded-full bg-[#F7EFE5] text-xl font-bold text-[#633D29]">{user?.name?.charAt(0) || <User />}</div><h2 className="mt-4 break-words text-lg font-semibold text-[#321B12]">{user?.name || 'Guest'}</h2><p className="mt-1 break-all text-sm text-[#715744]">{user?.email || 'Not signed in'}</p>{user?.studentId && <p className="mt-4 border-t border-[#E8D5C1] pt-3 text-sm text-[#715744]">Student ID <strong className="ml-2 text-[#321B12]">{user.studentId}</strong></p>}{user?.major && <p className="mt-2 text-sm text-[#715744]">Department <strong className="ml-2 text-[#321B12]">{user.major}</strong></p>}{user?.isLoggedIn && <button type="button" onClick={onNavigateOrders} className="mt-5 min-h-10 w-full rounded-lg border border-[#D8C3AE] px-3 text-sm font-semibold text-[#633D29] hover:bg-[#F7EFE5]">View my orders</button>}</section>
      <form onSubmit={save} className="space-y-5 rounded-xl border border-[#D8C3AE] bg-white p-5 sm:p-6"><div><h2 className="text-lg font-semibold text-[#321B12]">Regular order pickup</h2><p className="mt-1 text-sm text-[#715744]">All regular catalog orders use this fixed college pickup point. The remaining fields are optional student profile details.</p></div>{isSaved && <p role="status" className="flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"><Check className="h-4 w-4" />Profile details saved.</p>}
        <div className="rounded-lg border border-[#E8D5C1] bg-[#FFFCF8] p-3"><p className="text-xs font-semibold text-[#633D29]">College Campus – Main Entrance</p><p className="mt-1 text-sm text-[#715744]">{OFFICIAL_PICKUP_LOCATION}</p></div>
        <label className="block text-sm font-semibold text-[#321B12]">Hostel block and room<span className="relative mt-1.5 block"><MapPin className="absolute left-3 top-3 h-4 w-4 text-[#633D29]" /><input value={dormBlock} onChange={(e) => setDormBlock(e.target.value)} placeholder="e.g. Hostel 4, Room 204" className="min-h-11 w-full rounded-lg border border-[#D8C3AE] pl-10 pr-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-[#A8795D]" /></span></label>
        <label className="block text-sm font-semibold text-[#321B12]">Department or branch<span className="relative mt-1.5 block"><BookOpen className="absolute left-3 top-3 h-4 w-4 text-[#633D29]" /><input value={major} onChange={(e) => setMajor(e.target.value)} placeholder="Optional" className="min-h-11 w-full rounded-lg border border-[#D8C3AE] pl-10 pr-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-[#A8795D]" /></span></label>
        <button type="submit" className="min-h-11 rounded-lg bg-[#633D29] px-5 text-sm font-semibold text-white hover:bg-[#321B12]">Save preferences</button>
      </form>
    </div>
  </main>;
};
