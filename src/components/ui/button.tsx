import type { ComponentProps } from "react";

const BASE =
  "inline-flex h-9 shrink-0 items-center justify-center px-5 text-[13px] tracking-[0.15em] transition-colors disabled:cursor-not-allowed disabled:opacity-40";

const VARIANTS = {
  primary: "bg-gold text-on-gold hover:bg-gold-bright disabled:hover:bg-gold",
  secondary:
    "border border-line-strong text-ink hover:border-gold hover:text-gold disabled:hover:border-line-strong disabled:hover:text-ink",
} as const;

export function Button({
  variant = "secondary",
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof VARIANTS }) {
  return (
    <button type={type} className={`${BASE} ${VARIANTS[variant]}${className ? ` ${className}` : ""}`} {...props} />
  );
}
