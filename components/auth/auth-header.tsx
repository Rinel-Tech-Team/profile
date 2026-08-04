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
        <img src="/images/logo.jpg" alt="Logo" width={150} height={150} />
      </div>
      <h1 className="text-2xl font-semibold text-[#0a1e5e]">{title}</h1>
      <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}
