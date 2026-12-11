"use client";

import Link from "next/link";
import {
  Bell,
  LogOut,
  Search,
  Settings,
  ChevronDown,
  UserCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();

  const initials = (user?.name || "Admin")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 pl-16 sm:px-6 sm:pl-20 lg:pl-6">
      {/* Left Section */}
      <div className="min-w-0">
        <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
          <span>Pages</span>
          <span>/</span>
          <span className="font-medium text-slate-600">MicroFinance</span>
        </div>

        <h2 className="truncate text-base font-bold text-slate-900 sm:mt-1 sm:text-lg">
          Head Office
        </h2>

        <p className="hidden text-xs text-slate-400 sm:block">
          Centralized Management
        </p>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            placeholder="Search here..."
            className="h-10 w-48 rounded-lg border border-slate-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-50 lg:w-56"
          />
        </div>

        {/* Notifications - visual placeholder until notification API exists */}
        <div
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-500"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={20} />

          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
        </div>

        {/* Settings */}
        <Link
          href="/dashboard/settings"
          title="Settings"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
        >
          <Settings size={20} />
        </Link>

        {/* Divider */}
        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        {/* Admin Profile */}
        <div className="hidden items-center gap-2 sm:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
            {initials}
          </div>

          <div className="max-w-32">
            <p className="truncate text-sm font-semibold text-slate-800">
              {user?.name || "Administrator"}
            </p>

            <p className="text-xs text-slate-400">{user?.role || "ADMIN"}</p>
          </div>

          <ChevronDown size={15} className="text-slate-400" />
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={logout}
          title="Logout"
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-red-100 px-3 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={17} />
          <span className="hidden lg:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
