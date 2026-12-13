import { FiArrowRight, FiArrowUp, FiBookOpen, FiGrid, FiShoppingBag, FiUsers } from 'react-icons/fi';
import { Link } from 'react-router';

const exploreLinks = [
  { label: 'Browse all books', to: '/books', icon: FiBookOpen },
  { label: 'Explore categories', to: '/categories', icon: FiGrid },
  { label: 'Meet our authors', to: '/authors', icon: FiUsers },
];

const readerLinks = [
  { label: 'Your cart', to: '/cart', icon: FiShoppingBag },
  { label: 'Customer dashboard', to: '/dashboard', icon: FiArrowRight },
];

function FooterLinks({ title, links }) {
  return (
    <div className="footer-brand sm:col-span-2 lg:col-span-1">
      <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-white">{title}</h3>
      <ul className="mt-5 space-y-3">
        {links.map(({ label, to, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="group inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-amber-300"
            >
              <Icon className="h-4 w-4 text-amber-400/80 transition group-hover:text-amber-300" aria-hidden="true" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Footer() {
  const handleBackToTop = () => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <footer className="relative isolate overflow-hidden bg-slate-950 text-slate-300">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-amber-500/10 blur-[100px]" />
      <div className="pointer-events-none absolute -bottom-48 right-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/10 blur-[110px]" />

      <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-12 sm:px-6 sm:pt-16 lg:px-8">
        <div className="mb-12 flex flex-col gap-6 rounded-[28px] border border-amber-200/15 bg-gradient-to-br from-amber-300/10 via-white/[0.04] to-orange-400/10 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-300">A good book is waiting</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Make room for your next favorite.
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Explore stories, ideas, and new perspectives in our collection.
            </p>
          </div>
          <Link
            to="/books"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Find your next read
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-16">
          <div>
            <Link to="/" className="inline-flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-400 text-slate-950 shadow-lg shadow-amber-950/25">
                <FiBookOpen className="h-5 w-5" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xl font-bold tracking-tight text-white">
                  Book<span className="text-amber-300">Store</span>
                </span>
                <span className="block text-xs text-slate-400">Read · Learn · Grow</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
              A welcoming place to discover books, meet authors, and find your next great read.
            </p>
          </div>

          <FooterLinks title="Explore" links={exploreLinks} />
          <FooterLinks title="For readers" links={readerLinks} />
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-5 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-slate-400">
            © {new Date().getFullYear()} BookStore. Read · Learn · Grow.
          </p>
          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-slate-300 transition hover:border-amber-300/40 hover:bg-white/5 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            Back to top
            <FiArrowUp className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
