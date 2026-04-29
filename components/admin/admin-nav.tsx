"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

const items = [
  { href: "/admin/organizations", label: "Organizations" },
  { href: "/admin/webhooks", label: "Webhooks" }
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-2">
      {items.map((item) => {
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "rounded-lg px-3 py-2 text-sm font-medium transition-all duration-base ease-standard",
              active ? "bg-primary text-primary-foreground shadow-xs" : "bg-secondary/72 text-secondary-foreground hover:bg-secondary"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
