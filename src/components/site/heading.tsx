/** A section's heading, with its short intro, when set, in plain text beside it. */
export function Heading({ heading, intro }: { heading: string; intro: string }) {
  if (!heading && !intro) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
      {heading && <h2 className="title min-w-0">{heading}</h2>}
      {intro && <span className="font-semibold text-muted-foreground">{intro}</span>}
    </div>
  );
}
