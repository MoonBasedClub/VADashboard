export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-grid min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center p-6">{children}</div>
    </main>
  );
}
