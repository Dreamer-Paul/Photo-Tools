import type { ComponentProps } from "react";
import styles from "./select.module.css";

const SELECT =
  "h-9 min-w-40 cursor-pointer rounded-none border border-line-strong bg-page px-2.5 py-0 text-[13px] leading-[34px] text-ink outline-none transition-colors focus:border-gold";

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={`${styles.select} ${SELECT}${className ? ` ${className}` : ""}`} {...props} />;
}
