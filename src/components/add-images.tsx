import { useRef } from "react";

export function AddImages({ onAdd }: { onAdd: (files: File[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (list: FileList | null) => {
    if (!list) return;

    const files = Array.from(list).filter((f) => f.type.startsWith("image/"));

    if (files.length > 0) onAdd(files);
  };

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      className="flex w-full cursor-pointer flex-col items-center gap-2 border border-line-strong px-4 py-8 text-ink transition-colors hover:border-gold hover:text-gold"
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <span aria-hidden className="font-display text-3xl leading-none font-medium">+</span>
      <span className="font-serif text-sm tracking-[0.15em]">点击、拖拽或粘贴图片</span>
      <span className="text-xs leading-relaxed text-faint">支持 PNG / JPEG / WebP，Ctrl+V 可粘贴剪贴板图片</span>
    </button>
  );
}
