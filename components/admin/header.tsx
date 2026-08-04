// ─── Presentation Layer: Admin Header ───
// Top navigation bar dengan search, notifications, dan user dropdown

"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useAuthStore } from "@/stores/auth-store";
import { logout } from "@/core/actions/auth";
import {
  Search,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Menu,
} from "lucide-react";

type HeaderProps = {
  onToggleSidebar: () => void;
};

export function AdminHeader({ onToggleSidebar }: HeaderProps) {
  const { user } = useAuthStore();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const displayName = user?.username ?? "Admin";

  return (
    <header
      id="admin-header"
      className="sticky top-0 z-30 flex h-[72px] items-center border-b border-gray-200 bg-white/80 backdrop-blur-xl"
    >
      <div className="flex w-full items-center justify-between px-4 sm:px-6">
        {/* Left Section: Menu Toggle + Search */}
        <div className="flex items-center gap-3">
          {/* Mobile Menu Toggle */}
          <button
            id="sidebar-toggle"
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 lg:hidden"
            aria-label="Toggle sidebar"
          >
            <Menu size={22} />
          </button>

          {/* Search Bar */}
          <div className="relative hidden sm:block">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
              <Search size={18} />
            </span>
            <input
              id="header-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="h-10 w-[260px] rounded-lg border border-gray-200 bg-gray-50/80 pl-10 pr-4 text-sm text-gray-700 placeholder-gray-400 outline-none transition-all duration-200 focus:w-[320px] focus:border-brand-300 focus:bg-white focus:ring-2 focus:ring-brand-100 lg:w-[300px] lg:focus:w-[380px]"
            />
          </div>
        </div>

        {/* Right Section: Notifications + User */}
        <div className="flex items-center gap-2">
          {/* Mobile Search */}
          <button
            className="rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700 sm:hidden"
            aria-label="Search"
          >
            <Search size={20} />
          </button>

          {/* Notifications */}
          <button
            id="notifications-btn"
            className="relative rounded-lg p-2 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-700"
            aria-label="Notifications"
          >
            <Bell size={20} />
            {/* Notification Badge */}
            <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
              3
            </span>
          </button>

          {/* Divider */}
          <div className="mx-1 h-8 w-px bg-gray-200" />

          {/* User Dropdown */}
          <div ref={dropdownRef} className="relative">
            <button
              id="user-dropdown-trigger"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-gray-50"
            >
              {/* Avatar */}
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-sm font-bold text-white shadow-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>

              {/* Name & Role */}
              <div className="hidden text-left md:block">
                <p className="text-sm font-semibold text-gray-800">
                  {displayName}
                </p>
                <p className="text-[11px] text-gray-400">Administrator</p>
              </div>

              {/* Arrow */}
              <ChevronDown
                size={16}
                className={`hidden text-gray-400 transition-transform duration-200 md:block ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div
                id="user-dropdown-menu"
                className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-theme-lg"
                style={{ animation: "dropdownFadeIn 0.15s ease-out" }}
              >
                {/* User Info */}
                <div className="border-b border-gray-100 px-4 py-3">
                  <p className="text-sm font-semibold text-gray-800">
                    {displayName}
                  </p>
                  <p className="text-xs text-gray-400">Administrator</p>
                </div>

                {/* Menu Items */}
                <div className="p-1.5">
                  <Link
                    href="/admin/settings"
                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900"
                    onClick={() => setIsDropdownOpen(false)}
                  >
                    <User size={16} className="text-gray-400" />
                    Profile
                  </Link>
                </div>

                {/* Logout */}
                <div className="border-t border-gray-100 p-1.5">
                  <form action={logout}>
                    <button
                      id="logout-btn"
                      type="submit"
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-500 transition-colors hover:bg-red-50"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
