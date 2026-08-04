"use client";

import { useState, useEffect, useActionState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { login } from "@/core/actions/auth";
import type { LoginState } from "@/core/types/auth";
import { AuthCardLayout } from "@/components/layouts/auth-card-layout";
import { AuthHeader } from "@/components/auth/auth-header";
import {
  UserIcon,
  LockIcon,
  EyeClosedIcon,
  EyeOpenIcon,
} from "@/components/icons/auth-icons";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    null,
  );

  // Trigger toast on error
  useEffect(() => {
    if (state?.error) {
      toast.error(state.error);
    }
  }, [state]);

  // Load remembered credentials on mount
  useEffect(() => {
    try {
      const savedCredentials = localStorage.getItem("rinel_remembered_user");
      if (savedCredentials) {
        const { username: savedUsername, password: savedPassword } =
          JSON.parse(savedCredentials);
        if (savedUsername) setUsername(savedUsername);
        if (savedPassword) setPassword(savedPassword);
        setRememberMe(true);
      }
    } catch (error) {
      console.error("Failed to load remembered credentials:", error);
    }
  }, []);

  // Save or clear credentials on form submission
  const handleSubmit = () => {
    if (rememberMe) {
      localStorage.setItem(
        "rinel_remembered_user",
        JSON.stringify({ username, password }),
      );
    } else {
      localStorage.removeItem("rinel_remembered_user");
    }
  };

  return (
    <AuthCardLayout>
      {/* Header */}
      <AuthHeader
        title="Selamat Datang"
        subtitle="Silakan masuk ke akun Anda"
      />

      {/* Form */}
      <form
        action={formAction}
        onSubmit={handleSubmit}
        className="mt-8 space-y-5"
      >
        {/* Username Field */}
        <div>
          <label
            htmlFor="login-username"
            className="mb-2 block text-xs font-semibold tracking-wider text-gray-700 uppercase"
          >
            Username
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <UserIcon />
            </span>
            <input
              id="login-username"
              name="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Masukkan username"
              required
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all duration-200 focus:border-[#0a1e5e] focus:ring-2 focus:ring-[#0a1e5e]/10"
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-xs font-semibold tracking-wider text-gray-700 uppercase"
          >
            Password
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <LockIcon />
            </span>
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              required
              className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-11 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all duration-200 focus:border-[#0a1e5e] focus:ring-2 focus:ring-[#0a1e5e]/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600"
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
            >
              {showPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
            </button>
          </div>
        </div>

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <label
            htmlFor="login-remember"
            className="flex cursor-pointer items-center gap-2 text-sm text-gray-600 select-none"
          >
            <input
              id="login-remember"
              name="remember"
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 accent-[#0a1e5e]"
            />
            Ingat Saya
          </label>
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-[#0a1e5e] transition-colors hover:text-[#0a1e5e]/80"
          >
            Lupa Password?
          </Link>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          id="login-submit"
          disabled={pending}
          className="w-full rounded-lg bg-[#0a1e5e] py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0d2670] active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {pending ? "Memproses..." : "Masuk"}
        </button>
      </form>

      {/* Footer */}
      <p className="mt-8 text-center text-xs text-gray-400">
        ©2026 Rinel Tech Nusantara.
      </p>
    </AuthCardLayout>
  );
}
