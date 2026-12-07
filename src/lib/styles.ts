const BUTTON_BASE =
  "inline-flex items-center justify-center px-5 py-2 text-[13px] tracking-[0.15em] transition-colors disabled:cursor-not-allowed disabled:opacity-40";

export const BUTTON_PRIMARY = `${BUTTON_BASE} bg-gold text-on-gold hover:bg-gold-bright disabled:hover:bg-gold`;

export const BUTTON_SECONDARY = `${BUTTON_BASE} border border-line-strong text-ink hover:border-gold hover:text-gold disabled:hover:border-line-strong disabled:hover:text-ink`;

export const SEGMENT_GROUP = "flex border border-line-strong";

export function segmentClass(active: boolean) {
  return `px-4 py-1.5 text-[13px] tracking-[0.12em] transition-colors ${
    active ? "bg-gold-wash text-gold" : "text-muted hover:text-ink"
  }`;
}

export const FIELD =
  "border border-line-strong bg-page px-2.5 py-1.5 text-[13px] text-ink tabular-nums outline-none transition-colors focus:border-gold";

export const TOOLBAR = "flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line px-8 py-3.5";

export const TOOLBAR_LABEL = "text-xs tracking-[0.2em] text-faint";

export const IMAGE_TAG =
  "pointer-events-none absolute top-3 truncate bg-scrim px-2.5 py-1 text-xs tracking-wider text-ink backdrop-blur-sm";
