/** An original cloud hero carrying a container; it crosses the page as it scrolls. */
export function Mascot({ name }: { name: string }) {
  return (
    <div className="relative h-0">
      <div className="flyer">
        <svg viewBox="0 0 96 48" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="h-full w-full fill-card stroke-foreground" {...(name ? { role: "img" } : { "aria-hidden": true })}>
          {name && <title>{name}</title>}
          <path d="M2 17h7M1 25h10M3 33h7" />
          <path className="cape fill-accent" d="M48 14C36 8 26 14 14 9c3 7 1 11-3 16 6 0 9 4 9 10 12-5 22 0 30-3Z" />
          <path d="M57 35v6M65 35v6" />
          <path className="fill-accent" d="M50 40h22v7H50Z" />
          <path d="M40 36a8 8 0 0 1 1-16 12 12 0 0 1 22-5 10 10 0 0 1 12 9 6.5 6.5 0 0 1-2 12Z" />
          <path d="M73 30h9" strokeWidth="4" />
          <circle cx="86" cy="30" r="4" className="fill-accent" />
          <path className="fill-foreground" stroke="none" d="M53 20c7-3 13-3 19 0l-1 6c-3 3-6 1-8-1-3 3-7 3-9 0Z" />
          <path className="fill-card" stroke="none" d="M57 21h4v3h-4ZM65 21h4v3h-4Z" />
          <path d="M61 30q3 2.5 6 0" fill="none" />
        </svg>
      </div>
    </div>
  );
}
