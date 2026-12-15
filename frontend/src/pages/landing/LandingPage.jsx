import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Building2,
  GraduationCap,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  Users,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { PRODUCTS } from '../../data/products';

const BENEFITS = [
  {
    icon: GraduationCap,
    title: 'Built for campus life',
    text: 'Textbooks, tech, and dorm essentials in one place, with delivery and pickup that understand hostel life.',
  },
  {
    icon: Store,
    title: 'A real marketplace',
    text: 'Students can buy from the campus store and trade second-hand items with other verified students.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified access',
    text: 'Student, vendor, and admin accounts stay separate. Each person reaches only the dashboard for their role.',
  },
];

const STEPS = [
  { step: '01', title: 'Choose your account', text: 'Start as a student, a campus vendor, or an administrator. Each path has its own sign-in.' },
  { step: '02', title: 'Sign in securely', text: 'Students register with a college email. Vendors apply for approval. Admins use provisioned accounts only.' },
  { step: '03', title: 'Open your dashboard', text: 'After a successful sign-in, CollegeCart sends you to the student, vendor, or admin area that matches your account.' },
];

export const LandingPage = ({ onNavigate, onSearch, isLoggedIn = false }) => {
  const featuredProduct = PRODUCTS[0];
  return (
    <div className="bg-[#F7EFE5] text-[#321B12]">
      <section className="bg-[#321B12] text-[#FFFCF8]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D5C1]"><BadgeCheck className="h-4 w-4" /> A marketplace made for campus</p>
            <h1 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">Good finds for <span className="text-[#E8D5C1]">campus life.</span></h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F7EFE5]/85 sm:text-lg">Shop the campus store, pass along pre-loved essentials, and keep every order close to home.</p>
            {!isLoggedIn && <button type="button" onClick={() => onNavigate('roles')} className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#E8D5C1] px-6 py-3 text-sm font-bold text-[#321B12] transition-colors hover:bg-[#FFFCF8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Get Started <ArrowRight className="h-4 w-4" /></button>}
          </div>
          <div className="mx-auto w-full max-w-md">
            <div className="overflow-hidden rounded-xl bg-[#E8D5C1] text-[#321B12] shadow-xl">
              <div className="aspect-[4/3] overflow-hidden bg-[#D8C3AE]"><img src={featuredProduct.image} alt={featuredProduct.name} className="h-full w-full object-cover" /></div>
              <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-6">
                <div className="min-w-0 flex-1"><p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#633D29]">Campus favourite</p><h2 className="mt-2 line-clamp-2 text-xl font-semibold">{featuredProduct.name}</h2></div>
                <div className="text-right"><p className="text-lg font-bold">₹{featuredProduct.price.toLocaleString('en-IN')}</p><p className="text-xs text-[#633D29]">Verified campus stock</p></div>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3 rounded-lg border border-[#D8C3AE] bg-[#FFFCF8] px-4 py-3 sm:ml-8 sm:mr-8">
              <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E8D5C1] text-[#321B12]"><GraduationCap className="h-5 w-5" /></div>
              <div><p className="text-sm font-semibold">Made for students</p><p className="text-xs text-[#633D29]">Shop, trade, pick up</p></div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#633D29]">Browse by need</p><h2 className="mt-2 text-2xl font-semibold">Find your next campus essential</h2></div><button type="button" onClick={() => onSearch?.('all', '')} className="text-sm font-semibold text-[#633D29] underline-offset-4 hover:underline">Explore the store <ArrowRight className="ml-1 inline h-4 w-4" /></button></div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((category) => <button key={category.id} type="button" onClick={() => onSearch?.(category.id, '')} className="min-h-24 rounded-lg border border-[#D8C3AE] bg-[#FFFCF8] p-4 text-left transition-colors hover:border-[#A8795D] hover:bg-[#E8D5C1]/45"><span className="block text-xs font-semibold uppercase tracking-wide text-[#633D29]">{category.itemCount}</span><span className="mt-2 block text-sm font-semibold leading-snug text-[#321B12]">{category.name}</span></button>)}
        </div>
      </section>

      <section id="benefits" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#633D29]">Why CollegeCart</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#321B12]">A marketplace that stays on campus</h2>
          <p className="mt-3 text-sm leading-relaxed text-[#4C2D1F] sm:text-base">
            Visitors can learn how CollegeCart works before they sign in. Personalized dashboards open only after authentication.
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#E8D5C1] text-[#321B12]">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#321B12]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4C2D1F]">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="students" className="bg-white py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-xl bg-[#633D29] p-6 text-white sm:p-8">
            <ShoppingBag className="h-8 w-8 text-[#E8D5C1]" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight">Student shopping</h2>
            <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
              Search the campus catalog, keep a cart, check out, and follow orders back to a pickup hub or hostel delivery.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {['Product browsing and search', 'Shopping cart and checkout', 'My Orders and a student profile'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-[#E8D5C1]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-[#633D29]/20 bg-[#F7EFE5] p-6 sm:p-8">
            <Users className="h-8 w-8 text-[#633D29]" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#633D29]">Second-hand campus market</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#4C2D1F] sm:text-base">
              Students list used textbooks and dorm gear for classmates. Listings stay inside the student account, with contact through the marketplace.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-[#321B12]">
              {['Peer-to-peer listings', 'Verified student sellers', 'Campus pickup instead of stranger meetups'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-[#633D29]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="vendors" className="bg-[#E8D5C1]/55 py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#633D29]">For campus vendors</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#321B12]">Sell to a verified college community</h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#4C2D1F] sm:text-base">
              Vendors apply with a store name and business details. Approval stays with the platform. Until an application is approved, store management stays closed.
            </p>
          </div>
          <div className="rounded-xl border border-[#D8C3AE] bg-[#FFFCF8] p-6">
            <Building2 className="h-7 w-7 text-[#633D29]" />
            <h3 className="mt-3 text-lg font-bold">What an approved vendor manages</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4C2D1F]">
              Product listings, inventory, incoming orders, store details, and sales belong to the vendor dashboard. That dashboard is a separate module and is not included in this workspace.
            </p>
          </div>
        </div>
      </section>

      <section id="trust" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-[#633D29] text-white sm:grid sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="bg-[#633D29] p-6 sm:p-8">
            <ShieldCheck className="h-10 w-10 text-[#E8D5C1]" />
          </div>
          <div className="p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Secure, role-based campus access</h2>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/90 sm:text-base">
              Choosing Student, Vendor, or Admin only opens the matching sign-in screen. The account returned by authentication decides the dashboard. A student cannot open the admin area by typing its address, and a vendor waiting for approval does not get store controls.
            </p>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-[#321B12]">How CollegeCart works</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((item) => (
              <article key={item.step} className="rounded-2xl border border-[#D8C3AE] bg-[#F7EFE5] p-5">
                <p className="text-sm font-extrabold text-[#633D29]">{item.step}</p>
                <h3 className="mt-2 text-lg font-bold">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4C2D1F]">{item.text}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-4 text-sm text-[#4C2D1F]">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E8D5C1]/40 px-3 py-1 font-semibold text-[#321B12]">
              <Truck className="h-4 w-4" />
              Hostel delivery and campus pickup
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#633D29]/10 px-3 py-1 font-semibold text-[#633D29]">
              College email for students
            </span>
          </div>
        </div>
      </section>

      <footer id="about" className="bg-[#321B12] text-slate-300">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#633D29] font-bold text-white">C</span>
              <span className="font-bold text-white">CollegeCart</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">
              CollegeCart is the campus marketplace for student shopping, peer listings, and approved college vendors.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#E8D5C1]">About</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>Student store and second-hand market</li>
              <li>Vendor applications with approval</li>
              <li>Separate admin access</li>
            </ul>
          </div>
          <div id="contact">
            <h3 className="text-sm font-bold text-[#E8D5C1]">Contact</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>support@collegecart.campus</li>
              <li>Campus marketplace desk</li>
              <li>Weekdays, 9:00–17:00</li>
            </ul>
          </div>
          <div id="help">
            <h3 className="text-sm font-bold text-[#E8D5C1]">Help</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>Students use a college email to register.</li>
              <li>Admin accounts are issued by the college. There is no public admin signup.</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-[#E8D5C1] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© 2026 CollegeCart. Campus marketplace.</p>
            <p className="font-semibold text-[#E8D5C1]">Ivory, sand, and warm earth tones.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
