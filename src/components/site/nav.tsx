import { Icon } from "@/components/icon";
import { ModeToggle } from "@/components/mode-toggle";
import { NavLink } from "@/components/site/nav-link";
import type { Content } from "@/lib/content";
import Link from "next/link";

/** Labelled links: along the top on wide screens, along the bottom on phones. */
export function Nav({ nav, socials, profile }: Pick<Content, "nav" | "socials" | "profile">) {
  return (
    <header className="site-nav fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:pb-0 md:bottom-auto md:top-0 md:border-b md:border-t-0">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-1 px-2 sm:px-8">
        <Link href="/" aria-label={profile.name} className="mr-auto hidden shrink-0 items-center gap-3 md:flex">
          <span className="box paint-1 grid h-9 min-w-12 place-items-center px-2 text-sm font-bold">{profile.initials}</span>
          <span className="hidden max-w-56 truncate font-bold lg:block">{profile.name}</span>
        </Link>
        <nav aria-label="Main" className="flex min-w-0 flex-1 overflow-x-auto md:flex-initial md:gap-1">
          {nav.map((item) => (
            <NavLink key={item.href} href={item.href.startsWith("#") ? `/${item.href}` : item.href}>
              <Icon name={item.icon} className="size-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden shrink-0 items-center md:flex">
          {socials.map((social) => (
            <a
              key={social.name}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.name}
              title={social.name}
              className="grid size-11 place-items-center rounded hover:bg-muted"
            >
              <Icon name={social.icon} className="size-4" />
            </a>
          ))}
        </div>
        <ModeToggle />
      </div>
    </header>
  );
}
