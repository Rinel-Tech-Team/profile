// ─── Presentation Layer: Auth Header ───
// Reusable header component dengan logo dan judul untuk halaman auth

type AuthHeaderProps = {
  title: string;
  subtitle: string;
};

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="text-center">
      <div className="mb-5 flex justify-center">
        <img
          src="/images/logo-2.png"
          alt="Rinel Tech Logo"
          className="h-16 w-16 rounded-2xl object-cover shadow-lg border border-gray-200"
        />
      </div>
      <h1 className="text-2xl font-bold text-[#0a1e5e]">{title}</h1>
      <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

