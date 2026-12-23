import "react";

// Next ships a React that has this; the React 18 types do not list it yet.
declare module "react" {
  export const ViewTransition: ExoticComponent<{ children?: ReactNode; enter?: string; exit?: string; default?: string }>;
}
