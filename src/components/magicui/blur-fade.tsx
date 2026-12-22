interface BlurFadeProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

// CSS only, and only movement: content is readable before (or without) JavaScript.
export default function BlurFade({ children, className, delay = 0 }: BlurFadeProps) {
  return (
    <div className={`rise ${className ?? ""}`} style={{ animationDelay: `${Math.min(delay, 0.3)}s` }}>
      {children}
    </div>
  );
}
