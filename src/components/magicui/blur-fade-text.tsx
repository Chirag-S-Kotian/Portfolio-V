import { cn } from "@/lib/utils";

interface BlurFadeTextProps {
  text: string;
  className?: string;
  delay?: number;
}

export default function BlurFadeText({ text, className, delay = 0 }: BlurFadeTextProps) {
  return (
    <div className="flex">
      <span className={cn("inline-block rise", className)} style={{ animationDelay: `${Math.min(delay, 0.3)}s` }}>
        {text}
      </span>
    </div>
  );
}
