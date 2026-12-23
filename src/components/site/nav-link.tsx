"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const current = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="relative flex min-h-12 min-w-16 shrink-0 after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:bg-current after:transition-transform hover:after:scale-x-100 focus-visible:-outline-offset-4 focus-visible:after:scale-x-100 aria-[current=page]:after:scale-x-100 aria-[current=page]:after:bg-accent flex-1 md:flex-none flex-col items-center justify-center gap-1 rounded px-3 text-xs font-semibold hover:bg-muted md:min-h-10 md:flex-row md:gap-2 md:text-sm"
    >
      {children}
    </Link>
  );
}
