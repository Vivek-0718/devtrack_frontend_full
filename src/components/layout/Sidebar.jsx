import { LogOut, X } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  workspaceNavigation,
  accountNavigation,
} from "../../constants/navigation.js";
import { useAuthStore } from "../../store/authStore.js";
import Avatar from "../ui/Avatar.jsx";
import { logout } from "../../features/auth/services/authFlow.js";

function NavigationItems({ items, onNavigate }) {
  return items.map(({ label, to, icon: Icon }) => (
    <NavLink
      key={to}
      to={to}
      end={to === "/dashboard"}
      onClick={onNavigate}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"}`
      }
    >
      <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
      <span>{label}</span>
    </NavLink>
  ));
}

export default function Sidebar({ isMobileOpen, onNavigate, onClose }) {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();
  
  async function handleLogout() {
    await logout(); // POST /api/auth/logout, clears cookie, then clears the store
    onNavigate?.();
    navigate("/login", { replace: true });
  }
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 flex w-[260px] flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:translate-x-0 ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      aria-label="Main navigation"
    >
      <div className="flex h-[76px] items-center justify-between border-b border-slate-100 px-6">
        <img
          src="/assets/brand/devtrack-logo.svg"
          alt="DevTrack"
          className="h-9 w-auto"
        />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation"
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X size={18} />
        </button>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-6">
        <p className="px-3 pb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Workspace
        </p>
        <NavigationItems items={workspaceNavigation} onNavigate={onNavigate} />
        <div className="my-5 border-t border-slate-100" />
        <p className="px-3 pb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Account
        </p>
        <NavigationItems items={accountNavigation} onNavigate={onNavigate} />
      </nav>
      <div className="border-t border-slate-100 p-4">
        <div className="flex min-w-0 items-center gap-3 rounded-xl bg-slate-50 p-3">
          <Avatar name={user?.name || user?.email} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">
              {user?.name || "Signed in"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {user?.email || "DevTrack user"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-2 flex min-h-10 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          <LogOut size={17} /> Sign out
        </button>
      </div>
    </aside>
  );
}
