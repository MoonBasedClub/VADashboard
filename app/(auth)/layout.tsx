export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-grid-fade min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl items-center justify-center px-6 py-10">
        <div className="grid w-full items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="hidden space-y-6 lg:block">
            <p className="eyebrow">Voice Agent SaaS</p>
            <div className="space-y-4">
              <h1 className="max-w-xl text-5xl font-semibold tracking-[-0.06em] text-foreground">
                Operations clarity for teams running AI voice workflows at scale.
              </h1>
              <p className="max-w-lg text-base leading-7 text-muted-foreground">
                Follow onboarding, calls, leads, and provisioning from one quiet control surface built for speed and trust.
              </p>
            </div>
            <div className="grid max-w-lg gap-3 md:grid-cols-3">
              <div className="panel-surface-subtle p-4">
                <p className="eyebrow">Calls</p>
                <p className="mt-2 text-2xl font-semibold tracking-[-0.04em]">47</p>
              </div>
              <div className="panel-surface-subtle p-4">
                <p className="eyebrow">Qualified</p>
                <p className="mt-2 text-2xl font-semibold tracking-[-0.04em]">18</p>
              </div>
              <div className="panel-surface-subtle p-4">
                <p className="eyebrow">Booked</p>
                <p className="mt-2 text-2xl font-semibold tracking-[-0.04em]">$21K</p>
              </div>
            </div>
          </section>
          <div className="flex justify-center lg:justify-end">{children}</div>
        </div>
      </div>
    </main>
  );
}
