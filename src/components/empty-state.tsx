export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
      <span aria-hidden className="h-3 w-3 rotate-45 border border-gold/70" />
      <p className="font-serif text-2xl font-medium tracking-[0.2em] text-ink">{title}</p>
      <span aria-hidden className="h-px w-12 bg-gold/50" />
      <p className="text-sm tracking-wider text-faint">{hint}</p>
    </div>
  );
}
