// ─── Proxy (Route Protection) ───
// Menggantikan middleware.ts yang sudah deprecated di Next.js 16
// Proteksi route /admin/* dan redirect /login jika sudah login

import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const secretKey = process.env.SESSION_SECRET;
const encodedKey = new TextEncoder().encode(secretKey);

// Route yang perlu proteksi
const protectedRoutes = ["/admin"];

// Route publik (yang tidak boleh diakses kalau sudah login)
const publicAuthRoutes = ["/login", "/forgot-password"];

export async function proxy(request: NextRequest) {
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

  // Jika sudah login, jangan bisa akses /login atau /forgot-password
  const isPublicAuthRoute = publicAuthRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (isPublicAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/login", "/forgot-password"],
};
