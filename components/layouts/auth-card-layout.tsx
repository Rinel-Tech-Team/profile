// ─── Presentation Layer: Auth Card Layout ───
// Reusable layout wrapper untuk halaman login dan forgot-password
// Menyediakan background pattern + card container yang konsisten

type AuthCardLayoutProps = {
  children: React.ReactNode;
};

export function AuthCardLayout({ children }: AuthCardLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      {/* Background Dot Pattern */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle, #d0d5dd 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Card Container */}
      <div className="relative z-10 w-full max-w-[480px] rounded-lg border border-gray-200 bg-white px-8 py-10 shadow-theme-lg sm:px-12 sm:py-12">
        {children}
      </div>
    </div>
  );
}
