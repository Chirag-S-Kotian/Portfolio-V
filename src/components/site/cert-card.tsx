import { Content, mediaUrl } from "@/lib/content";
import { BadgeCheck } from "lucide-react";
import Image from "next/image";

/** "NPTEL, IIT Madras" stamps as NPTEL, "Infosys Springboard" as IS. */
function monogram(issuer: string) {
  const name = issuer.split(/[,·]/)[0].trim();
  const words = name.split(/\s+/);
  return words.length > 1 ? words.slice(0, 3).map((word) => Array.from(word)[0]).join("") : Array.from(name).slice(0, 5).join("");
}

/** A certificate is a customs pass: the issuer's stamp on top, a tear-off stub below. */
export function CertCard({ item, index, paint }: { item: Content["certifications"][number]; index: number; paint: number }) {
  const ring = `seal-${index}`;
  return (
    <li>
      <div className={`box paint-${paint} h-full p-1.5`}>
        <article className="flex h-full flex-col overflow-hidden rounded-sm bg-card text-card-foreground">
          {item.image && (
            // The whole certificate, whatever its shape; a click opens it full size.
            <a href={mediaUrl(item.image.key)} target="_blank" rel="noopener noreferrer" aria-label={`View ${item.title} certificate`} className="block p-3 pb-0">
              <Image src={mediaUrl(item.image.key)} alt="" width={640} height={480} sizes="(min-width: 1024px) 360px, 100vw" className="aspect-[4/3] w-full rounded-sm bg-white object-contain" />
            </a>
          )}
          <div className="flex flex-1 items-start gap-3 p-5">
            <div className="min-w-0 flex-1 space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.2em] tabular-nums text-muted-foreground" aria-hidden>
                No. {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="display text-xl">{item.title}</h3>
              <p className="font-semibold">{item.issuer}</p>
            </div>
            <svg viewBox="0 0 100 100" className="stamp size-24 shrink-0" aria-hidden>
              <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="3" />
              <circle cx="50" cy="50" r="29" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 3" />
              <path id={ring} d="M50 12a38 38 0 1 1-.1 0" fill="none" />
              <text fill="currentColor" fontSize="9" fontWeight="700">
                <textPath href={`#${ring}`} textLength="232" lengthAdjust="spacing">
                  {`${item.issuer} ★ `.toUpperCase()}
                </textPath>
              </text>
              <text x="50" y={item.issued ? 50 : 55} textAnchor="middle" fill="currentColor" fontSize="14" fontWeight="800">
                {monogram(item.issuer)}
              </text>
              {item.issued && (
                <text x="50" y="64" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700">
                  {item.issued}
                </text>
              )}
            </svg>
          </div>
          <div className="tear flex min-h-16 items-center justify-between gap-3 px-5 py-3">
            <span className="barcode" aria-hidden />
            {item.href && (
              <a href={item.href} target="_blank" rel="noopener noreferrer" className="btn bg-primary text-primary-foreground" aria-label={`Verify ${item.title}`}>
                <BadgeCheck className="size-4" />
                Verify
              </a>
            )}
          </div>
        </article>
      </div>
    </li>
  );
}
