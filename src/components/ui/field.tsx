import type { ComponentProps } from "react";

const FIELD =
  "h-9 rounded-none border border-line-strong bg-page px-2.5 py-0 text-[13px] leading-[34px] text-ink tabular-nums outline-none transition-colors focus:border-gold";

export function Field({ className, ...props }: ComponentProps<"input">) {
  return <input className={`${FIELD}${className ? ` ${className}` : ""}`} {...props} />;
}
