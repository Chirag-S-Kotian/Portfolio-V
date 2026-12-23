import { ViewTransition } from "react";

/** One page fades into the next; the menu stays where it is. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
