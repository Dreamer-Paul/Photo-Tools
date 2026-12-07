import type { ImageItem } from "../types";
import { croppedSize } from "../lib/images";
import { CroppedImage } from "./cropped-image";

interface ImageListProps {
  items: ImageItem[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onRemove: (id: string) => void;
  /** compare 显示 A/B；collage 显示勾选序号 */
  badgeMode?: "compare" | "collage";
}

const THUMB = 56;

function Thumbnail({ item }: { item: ImageItem }) {
  const { width, height } = croppedSize(item);
  const aspect = width / height;
  const w = aspect >= 1 ? THUMB : THUMB * aspect;
  const h = aspect >= 1 ? THUMB / aspect : THUMB;
  return (
    <div className="flex shrink-0 items-center justify-center" style={{ width: THUMB, height: THUMB }}>
      <div className="checkerboard relative overflow-hidden" style={{ width: w, height: h }}>
        <CroppedImage item={item} />
      </div>
    </div>
  );
}

export function ImageList({ items, selectedIds, onToggle, onRemove, badgeMode = "compare" }: ImageListProps) {
  if (items.length === 0) {
    return <p className="px-1 py-8 text-center font-serif text-sm tracking-widest text-faint">还没有图片，先在上方添加</p>;
  }

  return (
    <ul className="flex flex-col gap-3">
      {items.map((item) => {
        const selectedIndex = selectedIds.indexOf(item.id);
        const selected = selectedIndex >= 0;
        const { width, height } = croppedSize(item);
        return (
          <li key={item.id}>
            <div
              role="checkbox"
              aria-checked={selected}
              tabIndex={0}
              onClick={() => onToggle(item.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle(item.id);
                }
              }}
              className={`group flex cursor-pointer items-center gap-4 border p-3 transition-colors ${
                selected ? "border-gold bg-gold-wash" : "border-line bg-page hover:border-line-strong"
              }`}
            >
              <Thumbnail item={item} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-ink" title={item.name}>
                  {item.name}
                </p>
                <p className="mt-0.5 text-xs text-faint tabular-nums">
                  {Math.round(width)} × {Math.round(height)}
                  {item.crop && <span className="ml-2 text-gold/80">已裁剪</span>}
                </p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(item.id);
                  }}
                  className="mt-1.5 text-xs tracking-wider text-faint underline-offset-4 transition-colors hover:text-danger hover:underline"
                >
                  删除
                </button>
              </div>
              {selected && (
                <span className="grid h-7 min-w-7 shrink-0 place-items-center border border-gold px-1 font-display text-base leading-none font-semibold text-gold lining-nums">
                  {badgeMode === "collage" ? selectedIndex + 1 : selectedIndex === 0 ? "A" : "B"}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
