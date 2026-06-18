import { LogOut, Menu, UserRound } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-16 items-center justify-between border-b border-stone-200 bg-white px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" className="rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-50 md:hidden" onClick={onMenuClick}>
          <Menu size={18} />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-stone-500">Inventory Management System</p>
          <h1 className="truncate text-lg font-semibold text-stone-950">Operations Console</h1>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm text-stone-700 sm:flex">
          <UserRound size={16} />
          <span>{user?.name || "Admin"}</span>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </header>
  );
}
