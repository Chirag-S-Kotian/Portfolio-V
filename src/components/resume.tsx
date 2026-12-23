"use client";

/** The browser's own PDF viewer, with a loading tint until it is ready. */
export function ResumeFrame({ src }: { src: string }) {
  return (
    <div className="aspect-[8.5/11] w-full animate-pulse overflow-hidden rounded-sm bg-muted motion-reduce:animate-none [&:has(iframe[data-ready])]:animate-none">
      <iframe src={src} className="h-full w-full border-0" title="Resume Preview" onLoad={(e) => e.currentTarget.setAttribute("data-ready", "")} />
    </div>
  );
}
