import { useState } from 'react';
import { Menu, X, LogOut } from 'lucide-react';

const SECTIONS = [
  { id: 'benefits', label: 'Benefits' },
  { id: 'students', label: 'Students' },
  { id: 'vendors', label: 'Vendors' },
  { id: 'how-it-works', label: 'How it works' },
];

export const PublicHeader = ({ onNavigate, user, onLogout, showSectionLinks = false }) => {
  const [open, setOpen] = useState(false);
  const loggedIn = Boolean(user?.isLoggedIn);

  const go = (tab) => {
    setOpen(false);
    onNavigate(tab);
  };

  const goToSection = (id) => {
    setOpen(false);
    if (showSectionLinks) {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    onNavigate('landing');
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D8C3AE] bg-[#FFFCF8] text-[#321B12] shadow-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => go('landing')} className="flex items-center gap-2.5 text-left">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#321B12] text-lg font-extrabold text-[#F7EFE5]">
            C
          </span>
          <span>
            <span className="block text-lg font-bold leading-tight tracking-tight">CollegeCart</span>
            <span className="block text-[11px] font-medium text-[#80604D]">Campus marketplace</span>
          </span>
        </button>

        {showSectionLinks && (
          <nav className="hidden items-center gap-1 lg:flex">
            {SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => goToSection(section.id)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#633D29] hover:bg-[#F7EFE5]"
              >
                {section.label}
              </button>
            ))}
          </nav>
        )}

        {loggedIn && <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8C3AE] px-3 py-2 text-sm font-semibold text-[#321B12] hover:bg-[#F7EFE5]"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
        </div>}

        <button
          type="button"
          className="rounded-lg p-2 text-[#321B12] hover:bg-[#F7EFE5] sm:hidden"
          aria-label="Open menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="space-y-1 border-t border-[#D8C3AE] px-4 py-3 sm:hidden">
          {showSectionLinks &&
            SECTIONS.map((section) => (
              <button
                key={section.id}
                type="button"
                onClick={() => goToSection(section.id)}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-[#633D29] hover:bg-[#F7EFE5]"
              >
                {section.label}
              </button>
            ))}
          {loggedIn && (
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onLogout?.();
              }}
              className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-[#321B12] hover:bg-[#F7EFE5]"
            >
              Log out
            </button>
          )}
        </div>
      )}
    </header>
  );
};
