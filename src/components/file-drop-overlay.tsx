import { createPortal } from "react-dom";

export function FileDropOverlay({ active }: { active: boolean }) {
  return createPortal(
    <>
      <div
        aria-hidden
        inert={active ? undefined : true}
        data-active={active ? "true" : "false"}
        className={`pointer-events-none fixed inset-0 z-50 transition-opacity duration-200 ease-out motion-reduce:duration-100 ${
          active ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="absolute inset-0 bg-page" />
        <div className="absolute inset-6 border border-gold" />
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 text-center">
          <span aria-hidden className="h-3 w-3 rotate-45 border border-gold" />
          <p className="font-serif text-2xl font-medium tracking-[0.2em] text-gold">松开以添加图片</p>
          <span aria-hidden className="h-px w-12 bg-gold/50" />
          <p className="text-sm tracking-wider text-faint">支持 PNG / JPEG / WebP</p>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {active ? "松开以添加图片" : ""}
      </p>
    </>,
    document.body,
  );
}
