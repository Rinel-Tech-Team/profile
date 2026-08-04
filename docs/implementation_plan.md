# Implementasi Authentication dengan Supabase

Panduan step-by-step untuk menambahkan fitur login + admin dashboard + middleware protection ke project Next.js 16 kamu.

## Arsitektur

```mermaid
flowchart LR
    A["Login Page\n/login"] -->|username + password| B["Server Action\napp/actions/auth.ts"]
    B -->|query| C["Supabase DB\ntable: admins"]
    B -->|set cookie| D["Session Cookie"]
    D -->|setiap request| E["Middleware\nmiddleware.ts"]
    E -->|authorized| F["Dashboard\n/admin/dashboard"]
    E -->|unauthorized| A
    F -->|logout| G["Server Action\nlogout()"]
    G -->|delete cookie| A
```

## Overview File yang Perlu Dibuat/Diubah

| # | Action | File Path | Keterangan |
|---|--------|-----------|------------|
| 1 | SQL | Supabase SQL Editor | Buat table `admins` |
| 2 | INSTALL | Terminal | Install `bcryptjs` + `jose` |
| 3 | FIX | `app/database/supabase/server.ts` | Fix bug: ganti `createBrowserClient` → `createServerClient` |
| 4 | ADD | `.env.local` | Tambah `SESSION_SECRET` |
| 5 | NEW | `app/lib/session.ts` | Encrypt/decrypt JWT session |
| 6 | NEW | `app/actions/auth.ts` | Server Action: login + logout |
| 7 | MODIFY | `app/login/page.tsx` | Hubungkan form ke Server Action |
| 8 | NEW | `app/admin/dashboard/page.tsx` | Halaman dashboard admin |
| 9 | NEW | `middleware.ts` | Proteksi route `/admin/*` |
| 10 | SEED | Supabase SQL Editor | Insert admin user pertama |

---

## Step 1: Buat Table `admins` di Supabase

Buka **Supabase Dashboard** → **SQL Editor** → jalankan query ini:

```sql
-- Buat table admins
CREATE TABLE admins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  full_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Buat index untuk pencarian username yang cepat
CREATE INDEX idx_admins_username ON admins(username);
```

> [!IMPORTANT]
> Jalankan SQL ini di **Supabase Dashboard → SQL Editor**, bukan di terminal lokal.

---

## Step 2: Install Dependencies

Jalankan di terminal:

```bash
npm install bcryptjs jose
npm install -D @types/bcryptjs
```

**Penjelasan:**
- `bcryptjs` — untuk hash & verify password
- `jose` — untuk encrypt/decrypt JWT session (kompatibel dengan Edge Runtime / middleware Next.js)
- `@types/bcryptjs` — TypeScript types

---

## Step 3: Fix Bug di `app/database/supabase/server.ts`

> [!CAUTION]
> File `server.ts` kamu saat ini menggunakan `createBrowserClient` — ini **salah** untuk server-side. Harus pakai `createServerClient` dari `@supabase/ssr`.

**File:** `app/database/supabase/server.ts`

Ganti **SELURUH** isi file dengan:

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {}
        },
      },
    },
  );
}
```

**Yang berubah:** Baris 1 → `createServerClient` (sebelumnya `createBrowserClient`).

---

## Step 4: Tambah `SESSION_SECRET` di `.env.local`

**File:** `.env.local`

Tambahkan baris ini di bawah env yang sudah ada:

```
SESSION_SECRET=ganti_dengan_string_random_32_karakter_atau_lebih
```

Untuk generate secret yang aman, jalankan di terminal:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Copy output-nya dan pakai sebagai value `SESSION_SECRET`.

---

## Step 5: Buat File Session Helper

**File:** `app/lib/session.ts` **(NEW)**

```ts
import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secretKey = process.env.SESSION_SECRET;
const encodedKey = new TextEncoder().encode(secretKey);

// Tipe payload session
export type SessionPayload = {
  userId: string;
  username: string;
  expiresAt: Date;
};

// Encrypt payload menjadi JWT token
export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

// Decrypt JWT token menjadi payload
export async function decrypt(
  session: string | undefined = "",
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ["HS256"],
    });
    return payload as unknown as SessionPayload;
  } catch {
    console.log("Failed to verify session");
    return null;
  }
}

// Buat session baru (set cookie)
export async function createSession(userId: string, username: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 hari
  const session = await encrypt({ userId, username, expiresAt });
  const cookieStore = await cookies();

  cookieStore.set("session", session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    expires: expiresAt,
    sameSite: "lax",
    path: "/",
  });
}

// Ambil session saat ini
export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get("session")?.value;
  if (!session) return null;
  return await decrypt(session);
}

// Hapus session (untuk logout)
export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
}
```

> [!NOTE]
> Package `server-only` mungkin belum terinstall. Jika error, jalankan: `npm install server-only`

---

## Step 6: Buat Server Action untuk Login & Logout

**File:** `app/actions/auth.ts` **(NEW)**

```ts
"use server";

import { createClient } from "@/app/database/supabase/server";
import { createSession, deleteSession } from "@/app/lib/session";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";

export type LoginState = {
  error?: string;
} | null;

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

export async function logout() {
  await deleteSession();
  redirect("/login");
}
```

---

## Step 7: Update Login Page

**File:** `app/login/page.tsx` **(MODIFY)**

Ganti **SELURUH** isi file dengan code berikut. Perubahan utama:
- Import `useActionState` dari React
- Import Server Action `login`
- Form menggunakan `action={formAction}` bukan `onSubmit`
- Tambah `name` attribute pada input fields
- Tampilkan error message
- Loading state saat submit

```tsx
"use client";

import { useState, useActionState } from "react";
import { login, type LoginState } from "@/app/actions/auth";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    null,
  );

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      {/* Background Pattern */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, #d0d5dd 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Login Card */}
      <div className="relative z-10 w-full max-w-[480px] rounded-lg border border-gray-200 bg-white px-8 py-10 shadow-theme-lg sm:px-12 sm:py-12">
        {/* Logo */}
        <div className="mb-5 flex justify-center">
          <img src="/images/logo.jpg" alt="Logo" width={150} height={150} />
        </div>

        {/* Heading */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-[#0a1e5e]">
            Selamat Datang
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Silakan masuk ke akun Anda
          </p>
        </div>

        {/* Error Message */}
        {state?.error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">
            {state.error}
          </div>
        )}

        {/* Form */}
        <form action={formAction} className="space-y-5">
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
                className="h-4 w-4 rounded border-gray-300 accent-[#0a1e5e]"
              />
              Ingat Saya
            </label>
            <a
              href="#"
              className="text-sm font-medium text-[#0a1e5e] transition-colors hover:text-[#0a1e5e]/80"
            >
              Lupa Password?
            </a>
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
          © 2024 PT. Rinel Tech Nusantara.
        </p>
      </div>
    </div>
  );
}

/* ─── Inline SVG Icon Components ─── */

function UserIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function EyeClosedIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );
}

function EyeOpenIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}
```

**Perubahan penting dibanding versi sebelumnya:**
- Tidak lagi pakai `useState` untuk username/password (karena form native `action`)
- Tidak lagi pakai `onSubmit` / `e.preventDefault()`
- Tambah `name="username"` dan `name="password"` pada input (wajib agar `FormData` bisa ambil value)
- Error message ditampilkan dari `state?.error`
- Tombol disabled saat `pending`
- Checkbox disederhanakan (pakai native checkbox)

---

## Step 8: Buat Halaman Admin Dashboard

**File:** `app/admin/dashboard/page.tsx` **(NEW)**

```tsx
import { getSession } from "@/app/lib/session";
import { logout } from "@/app/actions/auth";
import { redirect } from "next/navigation";

export default async function AdminDashboardPage() {
  const session = await getSession();

  // Double check: jika tidak ada session, redirect ke login
  if (!session) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-lg rounded-lg border border-gray-200 bg-white p-10 text-center shadow-theme-lg">
        {/* Welcome Message */}
        <div className="mb-2 text-4xl">👋</div>
        <h1 className="text-2xl font-semibold text-[#0a1e5e]">
          Selamat Datang, {session.username}!
        </h1>
        <p className="mt-2 text-sm text-gray-500">
          Anda berhasil masuk ke Admin Dashboard.
        </p>

        {/* Logout Button */}
        <form action={logout} className="mt-8">
          <button
            type="submit"
            className="rounded-lg bg-red-500 px-6 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-red-600 active:scale-[0.98]"
          >
            Logout
          </button>
        </form>
      </div>
    </div>
  );
}
```

> [!NOTE]
> Ini adalah **Server Component** (tidak ada `"use client"`), sehingga bisa langsung `await getSession()` dan menggunakan `form action={logout}` untuk Server Action.

---

## Step 9: Buat Middleware untuk Proteksi Route

**File:** `middleware.ts` **(NEW)** — di **ROOT project** (sejajar dengan `app/`, bukan di dalam `app/`)

```ts
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secretKey = process.env.SESSION_SECRET;
const encodedKey = new TextEncoder().encode(secretKey);

// Route yang perlu proteksi
const protectedRoutes = ["/admin"];

// Route publik (yang tidak boleh diakses kalau sudah login)
const publicAuthRoutes = ["/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const sessionCookie = request.cookies.get("session")?.value;

  // Cek apakah session valid
  let isAuthenticated = false;
  if (sessionCookie) {
    try {
      await jwtVerify(sessionCookie, encodedKey, {
        algorithms: ["HS256"],
      });
      isAuthenticated = true;
    } catch {
      // Session invalid/expired
      isAuthenticated = false;
    }
  }

  // Proteksi route /admin/*
  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Jika sudah login, jangan bisa akses /login
  const isPublicAuthRoute = publicAuthRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (isPublicAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
```

> [!IMPORTANT]
> File `middleware.ts` harus di **root project** (sejajar dengan folder `app/`), **BUKAN** di dalam folder `app/`.
> 
> Struktur:
> ```
> rinel-portfolio/
> ├── app/
> ├── middleware.ts    ← DI SINI
> ├── package.json
> └── ...
> ```

---

## Step 10: Seed Admin User Pertama

Jalankan ini di **terminal** untuk generate hash password:

```bash
node -e "const bcrypt = require('bcryptjs'); bcrypt.hash('admin123', 10).then(h => console.log(h))"
```

Copy hash yang muncul (contoh: `$2a$10$xxxxx...`), lalu buka **Supabase Dashboard → SQL Editor** dan jalankan:

```sql
INSERT INTO admins (username, password, full_name)
VALUES (
  'admin',
  'PASTE_HASH_PASSWORD_DI_SINI',
  'Administrator'
);
```

> [!CAUTION]
> Ganti `'PASTE_HASH_PASSWORD_DI_SINI'` dengan hash yang kamu dapat dari perintah `node` di atas. **Jangan** masukkan password plaintext!

Dengan contoh di atas, kamu bisa login dengan:
- **Username:** `admin`
- **Password:** `admin123`

---

## Ringkasan Semua File

```
rinel-portfolio/
├── .env.local                          ← MODIFY (tambah SESSION_SECRET)
├── middleware.ts                       ← NEW
├── app/
│   ├── actions/
│   │   └── auth.ts                     ← NEW
│   ├── admin/
│   │   └── dashboard/
│   │       └── page.tsx                ← NEW
│   ├── database/
│   │   └── supabase/
│   │       ├── client.ts               (tidak berubah)
│   │       └── server.ts               ← FIX
│   ├── lib/
│   │   └── session.ts                  ← NEW
│   └── login/
│       └── page.tsx                    ← MODIFY
└── package.json                        (otomatis update setelah npm install)
```

## Verification Plan

Setelah semua step selesai:

1. Restart dev server: `npm run dev`
2. Buka `http://localhost:3000/login`
3. Coba login dengan username `admin` dan password `admin123`
4. Jika berhasil → redirect ke `/admin/dashboard` dengan pesan selamat datang
5. Klik tombol **Logout** → redirect ke `/login`
6. Coba akses `http://localhost:3000/admin/dashboard` tanpa login → harus redirect ke `/login`
7. Coba akses `http://localhost:3000/login` saat sudah login → harus redirect ke `/admin/dashboard`

## Open Questions

> [!IMPORTANT]
> Apakah kamu ingin password admin pertama diganti dari `admin123` ke yang lain? Silahkan ubah sebelum menjalankan Step 10.
