"use client";

import { useCallback, useState } from "react";

// A picture linked from the admin. Any host and SVG are allowed, so this is a plain <img>.
// If it cannot be shown, the badge keeps just its name.
export function SkillIcon({ src, fallback = null }: { src: string; fallback?: React.ReactNode }) {
  const [broken, setBroken] = useState<string>();
  // The picture may have failed before the page's script started.
  const check = useCallback(
    (image: HTMLImageElement | null) => {
      if (image?.complete) image.decode().catch(() => setBroken(src));
    },
    [src],
  );
  if (broken === src) return fallback;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={check}
      src={src}
      alt=""
      referrerPolicy="no-referrer"
      onError={() => setBroken(src)}
      // A white backing keeps dark logos visible on the dark badge.
      className="mr-1.5 h-4 w-4 rounded-sm bg-white object-contain p-px"
    />
  );
}
