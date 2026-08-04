"use client";

import { useState, useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { requestPasswordReset, resetPassword } from "@/core/actions/auth";
import type {
  ForgotPasswordState,
  ResetPasswordState,
} from "@/core/types/auth";
import { AuthCardLayout } from "@/components/layouts/auth-card-layout";
import { AuthHeader } from "@/components/auth/auth-header";
import {
  MailIcon,
  LockIcon,
  LoopIcon,
  EyeClosedIcon,
  EyeOpenIcon,
  ArrowRightIcon,
} from "@/components/icons/auth-icons";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [userEmail, setUserEmail] = useState("");

  // Show/Hide password toggles for step 2
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Form states for step 1 & 2
  const [requestState, requestAction, isRequestPending] = useActionState<
    ForgotPasswordState,
    FormData
  >(requestPasswordReset, null);

  const [resetState, resetAction, isResetPending] = useActionState<
    ResetPasswordState,
    FormData
  >(resetPassword, null);

  // Handle Step 1 state changes
  useEffect(() => {
    if (requestState?.error) {
      toast.error(requestState.error);
    } else if (requestState?.success) {
      toast.success(requestState.message || "Email terdaftar ditemukan.");
      if (requestState.email) {
        setUserEmail(requestState.email);
      }
      setStep(2);
    }
  }, [requestState]);

  // Handle Step 2 state changes
  useEffect(() => {
    if (resetState?.error) {
      toast.error(resetState.error);
    } else if (resetState?.success) {
      toast.success("Kata sandi berhasil diperbarui!");
      setStep(3);
    }
  }, [resetState]);

  return (
    <AuthCardLayout>
      {/* STEP 1: MASUKKAN EMAIL */}
      {step === 1 && (
        <div className="space-y-6">
          <AuthHeader
            title="Lupa Kata Sandi?"
            subtitle="Masukkan email terdaftar Anda untuk menerima kode verifikasi."
          />

          {/* Form Request */}
          <form action={requestAction} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-semibold tracking-wider text-gray-700 uppercase"
              >
                Alamat Email
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <MailIcon />
                </span>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="contoh@perusahaan.com"
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all duration-200 focus:border-[#0a1e5e] focus:ring-2 focus:ring-[#0a1e5e]/10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isRequestPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0a1e5e] py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0d2670] active:scale-[0.98] disabled:opacity-60"
            >
              {isRequestPending ? (
                "Memproses..."
              ) : (
                <>
                  <span>Kirim Kode</span>
                  <ArrowRightIcon />
                </>
              )}
            </button>
          </form>

          {/* Back to Login Link */}
          <div className="pt-2 mt-2 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-[#0a1e5e] uppercase transition-colors hover:text-[#0a1e5e]/80"
            >
              <span>Kembali ke Login</span>
            </Link>
          </div>
        </div>
      )}

      {/* STEP 2: ATUR KATA SANDI BARU */}
      {step === 2 && (
        <div className="space-y-6">
          <AuthHeader
            title="Atur Kata Sandi Baru"
            subtitle="Silakan masukkan kata sandi baru Anda untuk akun Anda."
          />

          {/* Reset Password Form */}
          <form action={resetAction} className="mt-6 space-y-5">
            {/* Hidden Email Field */}
            <input type="hidden" name="email" value={userEmail} />

            {/* New Password */}
            <div>
              <label
                htmlFor="newPassword"
                className="mb-2 block text-xs font-semibold tracking-wider text-gray-700 uppercase"
              >
                Kata Sandi Baru
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <LockIcon />
                </span>
                <input
                  id="newPassword"
                  name="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  required
                  placeholder="Masukkan kata sandi baru"
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-11 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all duration-200 focus:border-[#0a1e5e] focus:ring-2 focus:ring-[#0a1e5e]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600"
                >
                  {showNewPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                </button>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Minimal 8 karakter, mengandung huruf dan angka.
              </p>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-xs font-semibold tracking-wider text-gray-700 uppercase"
              >
                Konfirmasi Kata Sandi
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                  <LoopIcon />
                </span>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  placeholder="Ulangi kata sandi baru"
                  className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-11 pr-11 text-sm text-gray-800 placeholder-gray-400 outline-none transition-all duration-200 focus:border-[#0a1e5e] focus:ring-2 focus:ring-[#0a1e5e]/10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOpenIcon /> : <EyeClosedIcon />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isResetPending}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0a1e5e] py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0d2670] active:scale-[0.98] disabled:opacity-60"
            >
              {isResetPending ? (
                "Menyimpan..."
              ) : (
                <>
                  <span>Simpan Kata Sandi</span>
                  <ArrowRightIcon />
                </>
              )}
            </button>
          </form>

          {/* Back to Login */}
          <div className="pt-2 mt-2 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider text-[#0a1e5e] uppercase transition-colors hover:text-[#0a1e5e]/80"
            >
              <span>Kembali ke Masuk</span>
            </Link>
          </div>
        </div>
      )}

      {/* STEP 3: KATA SANDI BERHASIL DIPERBARUI */}
      {step === 3 && (
        <div className="py-2 text-center">
          {/* Checkmark Circle Badge */}
          <div className="mb-6 flex justify-center">
            <div
              className="flex h-24 w-24 items-center justify-center rounded-full"
              style={{ backgroundColor: "#b5f542" }}
            >
              <span
                className="material-symbols-outlined select-none"
                style={{
                  color: "#264800",
                  fontSize: "56px",
                  fontVariationSettings: "'FILL' 1",
                }}
              >
                check_circle
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight text-[#0a1e5e] leading-snug">
              Kata Sandi Berhasil
              <br />
              Diperbarui
            </h1>
            <p className="mt-3 text-sm text-gray-500 leading-relaxed max-w-[260px] mx-auto">
              Silakan masuk kembali dengan kata sandi baru Anda.
            </p>
          </div>

          {/* Redirect Button */}
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full rounded-lg bg-[#0a1e5e] py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-[#0d2670] active:scale-[0.98]"
          >
            Kembali ke Login
          </button>
        </div>
      )}
    </AuthCardLayout>
  );
}
