"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Gauge, LayoutDashboard, Phone, Settings, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

type SidebarItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const items: SidebarItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/calls", label: "Calls", icon: Phone },
  { href: "/leads", label: "Leads", icon: Sparkles },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings }
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-72 shrink-0 border-r border-border/70 bg-card/56 px-5 py-6 backdrop-blur-sm lg:block">
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="rounded-lg bg-primary p-2.5 text-primary-foreground shadow-xs">
          <Gauge className="h-4 w-4" />
        </div>
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">VA Dashboard</p>
          <p className="text-sm font-semibold tracking-[-0.03em]">Operations Console</p>
        </div>
      </div>
      <nav className="space-y-1.5">
        {items.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-base ease-standard",
                active
                  ? "bg-primary/10 text-primary shadow-xs ring-1 ring-primary/10"
                  : "text-muted-foreground hover:bg-secondary/72 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="panel-surface-subtle mt-8 space-y-2 p-4">
        <p className="eyebrow">Workspace Status</p>
        <p className="text-sm font-medium tracking-[-0.02em] text-foreground">Provisioning, analytics, and lead routing are all visible from one system.</p>
      </div>
    </aside>
  );
}
