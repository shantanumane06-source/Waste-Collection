import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function LeafIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
      <circle cx="14" cy="14" r="13" fill="#16A34A" fillOpacity="0.15" />
      <path d="M9 20c0-3 2-5 5-5s5 2 5 5" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
      <path d="M14 15V8" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 11l3-3 3 3" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="21" r="2" fill="#16A34A" />
    </svg>
  );
}

const USER_LINKS     = [
  { to: "/",         label: "🏠 Home" },
  { to: "/about",    label: "ℹ️ About" },
  { to: "/book",     label: "📦 Book Waste" },
  { to: "/bookings", label: "📋 My Bookings" },
  { to: "/wallet",   label: "👜 Wallet" },
];
const COLLECTOR_LINKS = [{ to: "/collector/dashboard", label: "📊 Dashboard" }];
const ADMIN_LINKS     = [{ to: "/admin", label: "⚙️ Admin Dashboard" }];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const role  = user?.role?.toLowerCase();
  const links = role === "admin" ? ADMIN_LINKS : role === "collector" ? COLLECTOR_LINKS : USER_LINKS;

  function handleLogout() { logout(); navigate("/"); setMenuOpen(false); }

  const base   = "text-gray-700 hover:bg-emerald-50 hover:text-emerald-600 transition-colors rounded-lg px-3 py-1.5 text-sm font-medium";
  const active = "bg-emerald-50 text-emerald-600 font-semibold";

  return (
    <>
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[60px] flex items-center justify-between">
          <NavLink to="/" className="flex items-center gap-2 text-xl font-bold text-emerald-600 no-underline">
            <LeafIcon /> EcoCollect
          </NavLink>

          <div className="hidden md:flex items-center gap-1">
            {links.map(({ to, label }) => (
              <NavLink key={to} to={to} end={to === "/"}
                className={({ isActive }) => `${base} ${isActive ? active : ""}`}>
                {label}
              </NavLink>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <div className="flex items-center gap-2 bg-emerald-50 rounded-lg px-3 py-1.5">
                  <span className="text-sm font-semibold text-emerald-700">{user.name || user.email}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    role === "admin" ? "bg-red-100 text-red-600"
                    : role === "collector" ? "bg-blue-100 text-emerald-700"
                    : "bg-emerald-100 text-emerald-700"}`}>{role}</span>
                </div>
                {role === "admin" && (
                  <button onClick={() => navigate("/admin")}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white border-none cursor-pointer hover:bg-red-700 transition-colors">
                    ⚙️ Admin
                  </button>
                )}
                <button onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200 text-red-600 bg-transparent hover:bg-red-50 cursor-pointer transition-colors">
                  Logout
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2 bg-emerald-50 rounded-lg px-3 py-1.5">
                <button onClick={() => navigate("/login")}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white border-none cursor-pointer hover:bg-emerald-700 transition-colors">
                  Login
                </button>
                <button onClick={() => navigate("/login/collector")}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-transparent text-gray-700 hover:bg-white border-none cursor-pointer transition-colors">
                  🚛 Collector
                </button>
              </div>
            )}
          </div>

          <button className="md:hidden flex flex-col gap-1 p-2 cursor-pointer bg-transparent border-none"
            onClick={() => setMenuOpen(!menuOpen)}>
            <span className={`block w-5 h-0.5 bg-gray-800 rounded transition-all ${menuOpen ? "rotate-45 translate-y-1.5" : ""}`} />
            <span className={`block w-5 h-0.5 bg-gray-800 rounded transition-all ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block w-5 h-0.5 bg-gray-800 rounded transition-all ${menuOpen ? "-rotate-45 -translate-y-1.5" : ""}`} />
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="md:hidden bg-white border-b border-gray-200 px-4 py-3 flex flex-col gap-2 z-40">
          {links.map(({ to, label }) => (
            <NavLink key={to} to={to} end={to === "/"} onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `block text-sm font-medium py-2 border-b border-gray-200 text-gray-700 no-underline ${isActive ? "text-emerald-600 font-semibold" : ""}`}>
              {label}
            </NavLink>
          ))}
          <div className="pt-2">
            {user ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{user.name || user.email}</span>
                  <button onClick={handleLogout}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold border border-red-200 text-red-600 bg-transparent cursor-pointer transition-colors">
                    Logout
                  </button>
                </div>
                {role === "admin" && (
                  <button onClick={() => { navigate("/admin"); setMenuOpen(false); }}
                    className="w-full px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600 text-white border-none cursor-pointer hover:bg-red-700 transition-colors">
                    ⚙️ Admin Dashboard
                  </button>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <button onClick={() => { navigate("/login"); setMenuOpen(false); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white border-none cursor-pointer transition-colors">
                  Login
                </button>
                <button onClick={() => { navigate("/login/collector"); setMenuOpen(false); }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold border border-gray-200 text-gray-700 bg-transparent cursor-pointer transition-colors">
                  🚛 Collector
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
