// ─── Application Layer: Auth Server Actions ───
// Server Actions untuk login, logout, dan lupa password

"use server";

import { createClient } from "@/infrastructure/supabase/server";
import {
  createSession,
  deleteSession,
} from "@/infrastructure/session/session";
import type {
  LoginState,
  ForgotPasswordState,
  ResetPasswordState,
} from "@/core/types/auth";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

/** Server Action: Login admin */
export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  // Validasi input
  if (!username || !password) {
    return { error: "Username dan password harus diisi." };
  }

  // Query ke Supabase
  const supabase = await createClient();
  const { data: admin, error } = await supabase
    .from("admins")
    .select("id, username, password, full_name")
    .eq("username", username)
    .single();

  // User tidak ditemukan
  if (error || !admin) {
    return { error: "Username atau password salah." };
  }

  // Verifikasi password
  const passwordMatch = await bcrypt.compare(password, admin.password);
  if (!passwordMatch) {
    return { error: "Username atau password salah." };
  }

  // Buat session
  await createSession(admin.id, admin.username);

  // Redirect ke dashboard
  redirect("/admin/dashboard");
}

/** Server Action: Logout admin */
export async function logout() {
  await deleteSession();
  redirect("/login");
}

/** Server Action: Request Lupa Kata Sandi (Kirim Kode / Cek Email) */
export async function requestPasswordReset(
  _prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const email = formData.get("email") as string;

  if (!email || !email.includes("@")) {
    return { error: "Silakan masukkan alamat email yang valid." };
  }

  const supabase = await createClient();
  const { data: admin, error } = await supabase
    .from("admins")
    .select("id, email")
    .eq("email", email.trim().toLowerCase())
    .single();

  if (error || !admin) {
    return { error: "Email tidak terdaftar dalam sistem." };
  }

  return {
    success: true,
    email: email.trim().toLowerCase(),
    message: "Email terdaftar ditemukan. Silakan atur kata sandi baru Anda.",
  };
}

/** Server Action: Reset Kata Sandi Baru */
export async function resetPassword(
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const email = formData.get("email") as string;
  const newPassword = formData.get("newPassword") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!email) {
    return { error: "Email tidak valid. Silakan ulangi proses lupa kata sandi." };
  }

  if (!newPassword || !confirmPassword) {
    return { error: "Semua kolom kata sandi wajib diisi." };
  }

  if (newPassword.length < 8) {
    return { error: "Kata sandi minimal 8 karakter." };
  }

  const hasLetter = /[a-zA-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  if (!hasLetter || !hasNumber) {
    return { error: "Kata sandi harus mengandung kombinasi huruf dan angka." };
  }

  if (newPassword !== confirmPassword) {
    return { error: "Konfirmasi kata sandi tidak cocok." };
  }

  // Hash password baru
  const hashedPassword = await bcrypt.hash(newPassword, 10);

  // Update password di Supabase
  const supabase = await createClient();
  const { error } = await supabase
    .from("admins")
    .update({ password: hashedPassword })
    .eq("email", email.trim().toLowerCase());

  if (error) {
    return { error: "Gagal memperbarui kata sandi. Silakan coba lagi." };
  }

  return {
    success: true,
    message: "Kata sandi berhasil diperbarui.",
  };
}
