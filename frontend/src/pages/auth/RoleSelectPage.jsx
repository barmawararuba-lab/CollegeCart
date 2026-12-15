import { GraduationCap, ShieldCheck, Store } from 'lucide-react';
import Button from '../../components/ui/Button';

const ROLES = [
  {
    id: 'student',
    title: 'Student',
    icon: GraduationCap,
    description: 'Shop the campus catalog, use your cart, trade second-hand items, and track orders.',
    points: ['College email registration', 'Catalog, cart, and checkout', 'Marketplace, orders, and profile'],
    action: 'Continue as student',
    tab: 'login',
    className: 'border-[#A8795D] bg-[#E8D5C1]/45',
    iconClass: 'bg-[#633D29] text-white',
  },
  {
    id: 'vendor',
    title: 'Vendor',
    icon: Store,
    description: 'Sign in to an approved store, or apply if vendor registration is available on the server.',
    points: ['Store sign-in', 'Approval required before selling', 'Listings, orders, and store profile'],
    action: 'Continue as vendor',
    tab: 'vendor-login',
    className: 'border-[#D8C3AE] bg-[#FFFCF8]',
    iconClass: 'bg-[#E8D5C1] text-[#321B12]',
  },
  {
    id: 'admin',
    title: 'Admin',
    icon: ShieldCheck,
    description: 'Platform staff sign in with an account that was provisioned for them. There is no public registration.',
    points: ['Dedicated admin sign-in', 'No public signup', 'People, vendors, catalog, and reports'],
    action: 'Continue as admin',
    tab: 'admin-login',
    className: 'border-[#633D29]/45 bg-[#FFFCF8]',
    iconClass: 'bg-[#633D29] text-white',
  },
];

export const RoleSelectPage = ({ onNavigate }) => {
  return (
    <div className="bg-[#F7EFE5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#633D29]">Choose an account</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#321B12] sm:text-4xl">How do you use CollegeCart?</h1>
          <p className="mt-3 text-sm leading-relaxed text-[#4C2D1F] sm:text-base">
            Pick the account that matches you. This choice opens the right sign-in screen. Your dashboard still depends on the role returned when authentication succeeds.
          </p>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <article key={role.id} className={`flex flex-col rounded-xl border p-6 ${role.className}`}>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${role.iconClass}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-4 text-2xl font-extrabold text-[#321B12]">{role.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4C2D1F]">{role.description}</p>
                <ul className="mt-4 flex-1 space-y-2 text-sm text-[#321B12]">
                  {role.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#633D29]" />
                      {point}
                    </li>
                  ))}
                </ul>
                <Button
                  variant="primary"
                  iconRight="arrowRight"
                  className="mt-6 w-full"
                  onClick={() => onNavigate(role.tab)}
                >
                  {role.action}
                </Button>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
