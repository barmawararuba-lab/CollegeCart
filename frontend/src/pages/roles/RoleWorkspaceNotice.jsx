import { LogOut, ShieldAlert } from 'lucide-react';

const COPY = {
  vendor: {
    title: 'Vendor dashboard is not in this project',
    body: 'Authentication recognized a vendor account. Product listings, inventory, incoming orders, store details, and sales are owned by the vendor module, which is not in this workspace. This screen does not invent that data.',
  },
  admin: {
    title: 'Admin dashboard is not in this project',
    body: 'Authentication recognized an admin account. Student and vendor management, vendor approval, catalog controls, activity reports, and platform settings are owned by the admin module, which is not in this workspace. This screen does not invent that data.',
  },
};

export const RoleWorkspaceNotice = ({ role, user, onLogout }) => {
  const copy = COPY[role] || COPY.admin;
  return (
    <div className="bg-[#F7EFE5] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-2xl rounded-3xl border-2 border-[#633D29] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#633D29] text-white">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-bold uppercase tracking-[0.16em] text-[#633D29]">{role} access</p>
        <h1 className="mt-2 text-2xl font-extrabold text-[#321B12]">{copy.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#4C2D1F]">{copy.body}</p>
        <p className="mt-4 rounded-xl bg-[#E8D5C1]/40 px-3 py-3 text-sm text-[#321B12]">
          Signed in as {user?.email || user?.name || role}. Other role dashboards stay blocked for this account.
        </p>
        <button
          type="button"
          onClick={onLogout}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#633D29] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#321B12]"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );
};
