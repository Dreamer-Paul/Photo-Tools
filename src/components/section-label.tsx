import type { ReactNode } from "react";

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-xs tracking-[0.2em] text-faint">
      <span aria-hidden className="h-px w-4 bg-gold/60" />
      {children}
    </h2>
  );
}
