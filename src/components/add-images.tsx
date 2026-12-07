import { useRef, useState } from "react";

export function AddImages({ onAdd }: { onAdd: (files: File[]) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (list: FileList | null) => {
    if (!list) return;

    const files = Array.from(list).filter((f) => f.type.startsWith("image/"));

    if (files.length > 0) onAdd(files);
  };

  return (
    <button
      type="button"
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
      className={`group flex w-full cursor-pointer flex-col items-center gap-2 border px-4 py-8 transition-colors ${
        dragOver
          ? "border-gold bg-gold-wash text-gold"
          : "border-line-strong text-ink hover:border-gold hover:text-gold"
      }`}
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
