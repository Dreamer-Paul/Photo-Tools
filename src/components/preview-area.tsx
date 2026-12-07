import type { CompareMode, ImageItem } from "@/types";
import { DividerCompare } from "./divider-compare";
import { FlickerCompare } from "./flicker-compare";
import { EmptyState } from "./empty-state";
import { BUTTON_SECONDARY, SEGMENT_GROUP, TOOLBAR, segmentClass } from "@/lib/styles";

interface PreviewAreaProps {
  a: ImageItem | null;
  b: ImageItem | null;
  mode: CompareMode;
  onModeChange: (mode: CompareMode) => void;
  onCrop: () => void;
}

const MODES: { id: CompareMode; label: string }[] = [
  { id: "divider", label: "分界线" },
  { id: "flicker", label: "闪烁" },
];

export function PreviewArea({ a, b, mode, onModeChange, onCrop }: PreviewAreaProps) {
  if (!a || !b) {
    const count = (a ? 1 : 0) + (b ? 1 : 0);
    return (
      <EmptyState title={`已选 ${count} / 2 张图片`} hint="在左侧列表中勾选两张图片后开始对比" />
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className={TOOLBAR}>
        <div className={SEGMENT_GROUP}>
          {MODES.map((m) => (
            <button key={m.id} type="button" onClick={() => onModeChange(m.id)} className={segmentClass(mode === m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onCrop}
          title="框选一个区域，同时裁剪两张图，生成新的一组副本"
          className={BUTTON_SECONDARY}
        >
          裁剪区域
        </button>
        <span className="min-w-0 flex-1 truncate text-right text-xs tracking-wider text-faint">
          A · {a.name}
          <span className="mx-3 font-display text-sm text-gold italic">vs</span>B · {b.name}
        </span>
      </div>
      <div className="min-h-0 flex-1 p-8">
        {mode === "divider" ? <DividerCompare a={a} b={b} /> : <FlickerCompare a={a} b={b} />}
      </div>
    </div>
  );
}
