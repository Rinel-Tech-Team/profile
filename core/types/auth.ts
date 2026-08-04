// ─── Domain Layer: Auth Types ───
// Tipe-tipe yang digunakan di seluruh aplikasi untuk authentication

/** Representasi admin dari database */
export type Admin = {
  id: string;
  username: string;
  email: string | null;
  password: string;
  full_name: string | null;
};

/** Data session yang disimpan di JWT cookie */
export type SessionPayload = {
  userId: string;
  username: string;
  expiresAt: Date;
};

/** State dari Server Action login */
export type LoginState = {
  error?: string;
} | null;

/** State dari Server Action request reset password */
export type ForgotPasswordState = {
  error?: string;
  success?: boolean;
  message?: string;
  email?: string;
} | null;

/** State dari Server Action reset password */
export type ResetPasswordState = {
  error?: string;
  success?: boolean;
  message?: string;
} | null;

/** Data user yang aman untuk client (tanpa password) */
export type AuthUser = {
  userId: string;
  username: string;
};
