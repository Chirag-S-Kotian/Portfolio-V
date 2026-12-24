/** A round rubber stamp: words round the ring, a mark and an optional line in the middle. */
export function Stamp({ id, ring, mark, note, className }: { id: string; ring: string; mark: string; note?: string; className: string }) {
  return (
    <svg viewBox="0 0 100 100" className={`stamp shrink-0 ${className}`} aria-hidden>
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="3" />
      <circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
      <path id={id} d="M50 12a38 38 0 1 1-.1 0" fill="none" />
      <text fill="currentColor" fontSize="9" fontWeight="700">
        <textPath href={`#${id}`} textLength="232" lengthAdjust="spacing">
          {`${ring} ★ `.toUpperCase()}
        </textPath>
      </text>
      <text x="50" y={note ? 50 : 55} textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">
        {mark}
      </text>
      {note && (
        <text x="50" y="64" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700">
          {note}
        </text>
      )}
    </svg>
  );
}
