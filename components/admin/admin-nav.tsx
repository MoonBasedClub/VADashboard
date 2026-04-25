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
              "rounded-md px-3 py-1.5 text-sm transition-colors",
              active ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:opacity-90"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
