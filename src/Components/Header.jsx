
import {
  FiBookOpen,
  FiChevronDown,
  FiGrid,
  FiLogOut,
  FiMenu,
  FiSearch,
  FiShield,
  FiShoppingCart,
  FiUser,
  FiX,
} from 'react-icons/fi';
import { useContext, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';

import CartDrawer from '@/Components/CartDrawer';
import { Badge } from '@/Components/ui/badge';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/Components/ui/sheet';
import { AuthContext } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { checkAdminAccess } from '@/data/admin';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Books', to: '/books' },
  { label: 'Categories', to: '/categories' },
  { label: 'Authors', to: '/authors' },
];

function ProfileMenu({ user, onLogout, onDashboard, onAdminDashboard, isAdmin = false, mobile = false }) {
  const menuRef = useRef(null);
  const initials = (user.displayName?.[0] || user.email?.[0] || 'U').toUpperCase();
  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  return (
    <details ref={menuRef} className="relative">
      <summary
        className={`flex cursor-pointer list-none items-center [&::-webkit-details-marker]:hidden ${
          mobile
            ? 'w-full justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-left'
            : 'h-10 w-10 justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 shadow-sm transition hover:border-amber-200 hover:bg-amber-50'
        }`}
        aria-label="Open profile menu"
      >
        <span className={`flex items-center ${mobile ? 'gap-3' : ''}`}>
          <span className={`flex items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-amber-500 to-orange-400 font-semibold text-white ${
            mobile ? 'h-10 w-10 text-sm' : 'h-full w-full text-sm'
          }`}>
            {user.photoURL ? (
              <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
            ) : initials}
          </span>
          {mobile && (
            <span>
              <span className="block text-sm font-semibold text-slate-900">{user.displayName || 'My Profile'}</span>
              <span className="block text-xs text-slate-500">{user.email}</span>
            </span>
          )}
        </span>
        {mobile && <FiChevronDown className="h-4 w-4 text-slate-500" aria-hidden="true" />}
      </summary>
      <div className={`z-[70] rounded-2xl border border-amber-100 bg-white p-2 shadow-xl ${
        mobile ? 'mt-2 w-full' : 'absolute right-0 top-full mt-2 w-52'
      }`}>
        {isAdmin && (
          <Link
            to="/admin"
            onClick={() => {
              closeMenu();
              if (onAdminDashboard) onAdminDashboard();
            }}
            className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-amber-50 hover:text-amber-900"
          >
            <FiShield className="h-4 w-4 text-amber-700" aria-hidden="true" />
            Admin dashboard
          </Link>
        )}
        <Link
          to="/dashboard"
          onClick={() => {
            closeMenu();
            if (onDashboard) onDashboard();
          }}
          className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-amber-50 hover:text-amber-900"
        >
          <FiGrid className="h-4 w-4 text-amber-700" aria-hidden="true" />
          {isAdmin ? 'Customer dashboard' : 'Go to dashboard'}
        </Link>
        <button
          type="button"
          onClick={() => {
            closeMenu();
            onLogout();
          }}
          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-amber-50 hover:text-amber-900"
        >
          <FiLogOut className="h-4 w-4 text-amber-700" aria-hidden="true" />
          Logout
        </button>
      </div>
    </details>
  );
}

const Header = () => {
  const navigate = useNavigate();
  const { itemCount } = useCart();
  const { user, logOutUser } = useContext(AuthContext) ?? {};
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminAccess, setAdminAccess] = useState({ userId: null, allowed: false });
  const isLoggedIn = Boolean(user);
  const isAdmin = Boolean(user && adminAccess.userId === user.uid && adminAccess.allowed);

  useEffect(() => {
    let active = true;
    if (!user) return () => { active = false; };

    user.getIdToken()
      .then(checkAdminAccess)
      .then((hasAdminAccess) => {
        if (active) setAdminAccess({ userId: user.uid, allowed: hasAdminAccess });
      })
      .catch((error) => {
        if (active) console.error('Could not check admin access:', error);
      });

    return () => {
      active = false;
    };
  }, [user]);

  const handleFiSearch = (event) => {
    event.preventDefault();
    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      navigate('/books');
      return;
    }

    navigate(`/books?search=${encodeURIComponent(trimmedQuery)}`);
  };

  const handleFiLogOut = async () => {
    if (logOutUser) {
      await logOutUser();
    }
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
            <FiBookOpen className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xl font-bold tracking-tight text-slate-900">Book<span className="text-amber-600">Store</span></p>
            <p className="text-[10px] leading-none text-slate-500">Read · Learn · Grow</p>
          </div>
        </Link>

        <form onSubmit={handleFiSearch} className="hidden flex-1 justify-center px-6 lg:flex">
          <div className="relative w-full max-w-xl">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search for books..."
              className="h-12 rounded-full border-slate-200 bg-slate-50 pl-11 pr-4 text-sm shadow-sm transition focus-visible:ring-amber-200"
            />
          </div>
        </form>

        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `rounded-full px-3 py-2 text-sm font-medium transition ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => navigate('/books')}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 lg:hidden"
            aria-label="Search books"
          >
            <FiSearch className="h-4 w-4" />
          </button>

          {isLoggedIn && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              aria-label="Open cart"
            >
              <FiShoppingCart className="h-4 w-4" />
              {itemCount > 0 ? (
                <Badge className="absolute -right-1 -top-1 min-h-5 min-w-5 rounded-full bg-amber-500 px-1.5 text-[10px] text-white ring-2 ring-white">
                  {itemCount}
                </Badge>
              ) : null}
            </button>
          )}

          {isLoggedIn ? (
            <div className="hidden items-center gap-3 lg:flex">
              <ProfileMenu user={user} onLogout={handleFiLogOut} isAdmin={isAdmin} />
            </div>
          ) : (
            <div className="hidden items-center gap-2 lg:flex">
              <Button variant="ghost" onClick={() => navigate('/login')} className="gap-2">
                <FiUser className="h-4 w-4" /> Login
              </Button>
              <Button onClick={() => navigate('/register')}>Register</Button>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 lg:hidden" onClick={() => setMobileOpen(true)}>
              <FiMenu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm p-0">
              <div className="flex items-center justify-between border-b px-5 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-white">
                    <FiBookOpen className="h-4 w-4" />
                  </div>
                  <span className="text-lg font-semibold text-slate-900">Book<span className="text-amber-600">Store</span></span>
                </div>
                <button type="button" onClick={() => setMobileOpen(false)} className="rounded-full p-2 text-slate-500 hover:bg-slate-100">
                  <FiX className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2 p-5">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center rounded-2xl px-3 py-3 text-base font-medium transition ${
                        isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
                {isLoggedIn && (
                  <NavLink to="/cart" onClick={() => setMobileOpen(false)} className="flex items-center rounded-2xl px-3 py-3 text-base font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900">
                    Cart {itemCount > 0 ? `(${itemCount})` : ''}
                  </NavLink>
                )}

                {isLoggedIn ? (
                  <div className="pt-3">
                    <ProfileMenu
                      user={user}
                      mobile
                      isAdmin={isAdmin}
                      onDashboard={() => setMobileOpen(false)}
                      onAdminDashboard={() => setMobileOpen(false)}
                      onLogout={() => {
                        setMobileOpen(false);
                        handleFiLogOut();
                      }}
                    />
                  </div>
                ) : (
                  <div className="space-y-3 pt-3">
                    <Button variant="outline" className="w-full justify-center" onClick={() => { setMobileOpen(false); navigate('/login'); }}>
                      Login
                    </Button>
                    <Button className="w-full justify-center" onClick={() => { setMobileOpen(false); navigate('/register'); }}>
                      Register
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      </header>
      <CartDrawer open={cartOpen} onOpenChange={setCartOpen} />
    </>
  );
};

export default Header;