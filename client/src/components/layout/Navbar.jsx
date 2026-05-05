import { Link, NavLink } from "react-router-dom";
import { MoonStar, ShoppingBag, SunMedium } from "lucide-react";
import Button from "../common/Button";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const navItemClass = ({ isActive }) =>
    `text-sm font-medium transition ${isActive ? "text-brand-600" : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"}`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-white/80 shadow-[0_10px_40px_rgba(15,23,42,0.05)] backdrop-blur-2xl dark:bg-slate-950/80">
      <div className="section-shell flex h-20 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-sky-500 text-white shadow-glow">
            <ShoppingBag size={20} />
          </div>
          <div>
            <p className="font-display text-lg font-bold">Smart Shopping Assistant</p>
            <p className="text-xs text-slate-500">Stable catalog. Smarter comparisons.</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 rounded-full border border-slate-200/80 bg-white/75 p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 md:flex">
          <NavLink className={navItemClass} to="/">
            Home
          </NavLink>
          <NavLink className={navItemClass} to="/dashboard">
            Dashboard
          </NavLink>
          <NavLink className={navItemClass} to="/wishlist">
            Wishlist
          </NavLink>
          <NavLink className={navItemClass} to="/profile">
            Profile
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="rounded-2xl border border-slate-200 bg-white p-3 transition hover:-translate-y-0.5 dark:border-slate-700 dark:bg-slate-900"
          >
            {theme === "dark" ? <SunMedium size={18} /> : <MoonStar size={18} />}
          </button>
          {user ? (
            <div className="hidden items-center gap-3 sm:flex">
              <div className="text-right">
                <p className="text-sm font-semibold">{user.fullName}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <Button variant="secondary" onClick={logout}>
                Logout
              </Button>
            </div>
          ) : (
            <div className="hidden gap-3 sm:flex">
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/signup">
                <Button>Get Started</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
