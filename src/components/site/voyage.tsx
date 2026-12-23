/** Stops along one route, with a boat that travels it as the page scrolls. */
export function Voyage({ stops }: { stops: { key: string; badge: React.ReactNode; body: React.ReactNode }[] }) {
  return (
    <div className="voyage relative">
      <div className="absolute bottom-6 left-7 top-6 border-l-[3px] border-dashed border-foreground/35" aria-hidden />
      {/* The route behind the boat, drawn as the page scrolls. */}
      <div className="wake absolute bottom-10 left-7 top-14 w-[3px] origin-top bg-accent" aria-hidden />
      <div className="pointer-events-none absolute bottom-10 left-7 top-14 z-10" aria-hidden>
        <div className="voyage-ship h-full">
          <svg className="-ml-[calc(1rem-1.5px)] h-6 w-8" viewBox="0 0 32 24">
            <path d="M2 12h28l-6 10H8Z" className="fill-foreground" />
            <path d="M9 3h7v9H9Z" className="fill-accent" />
            <path d="M17 6h7v6h-7Z" className="fill-muted-foreground" />
          </svg>
        </div>
      </div>
      <ol className="space-y-8">
        {stops.map((stop, i) => (
          <li key={stop.key} className="relative flex items-start gap-5">
            <span className={`box paint-1 relative grid size-14 shrink-0 place-items-center p-1`}>{stop.badge}</span>
            <div className="min-w-0 flex-1 border-b-2 pb-6">{stop.body}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
