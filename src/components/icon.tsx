import { Icons, type IconProps } from "@/components/icons";
import { HomeIcon } from "lucide-react";

const byName: Record<string, (props: IconProps) => React.ReactNode> = {
  github: Icons.github,
  linkedin: Icons.linkedin,
  x: Icons.x,
  email: Icons.email,
  globe: Icons.globe,
  home: (props) => <HomeIcon {...(props as object)} />,
  resume: Icons.dashboard,
};

export function Icon({ name, className }: { name: string; className?: string }) {
  const Chosen = byName[name] ?? Icons.globe;
  return <>{Chosen({ className })}</>;
}
