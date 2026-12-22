import { cn } from "@/lib/utils";

// Empty shapes standing where content is still on its way.
export function Bone({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-md bg-muted motion-reduce:animate-none", className)} />;
}

export function Bones({ count, className, each }: { count: number; className?: string; each: string }) {
  return (
    <div className={className}>
      {Array.from({ length: count }, (_, i) => (
        <Bone key={i} className={each} />
      ))}
    </div>
  );
}

export function Loading({ children }: { children: React.ReactNode }) {
  return (
    <div role="status" aria-label="Loading" className="w-full space-y-10">
      {children}
    </div>
  );
}
