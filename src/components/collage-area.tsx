import { useEffect, useMemo, useRef, useState } from "react";
import type { AspectRatio, GridLayout, ImageItem } from "@/types";
import { downloadBlob } from "@/lib/export-gif";
import {
  ASPECT_RATIOS,
  DEFAULT_RATIO,
  DEFAULT_WIDTH,
  WIDTH_PRESETS,
  defaultLayout,
  drawCollage,
  exportCollagePng,
  layoutKey,
  layoutOptionLabel,
  layoutsForCount,
  loadElement,
  sizeFromHeight,
  sizeFromWidth,
} from "@/lib/collage";
import { useFitBox } from "@/hooks/use-fit-box";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Select } from "@/components/ui/select";
import { TOOLBAR, TOOLBAR_LABEL } from "@/lib/styles";

interface CollageAreaProps {
  items: ImageItem[];
}

export function CollageArea({ items }: CollageAreaProps) {
  const [ratio, setRatio] = useState<AspectRatio>(DEFAULT_RATIO);
  const [size, setSize] = useState(() => sizeFromWidth(DEFAULT_WIDTH, DEFAULT_RATIO));
  const [layout, setLayout] = useState<GridLayout | null>(() => defaultLayout(items.length));
  const [exporting, setExporting] = useState(false);
  const [widthDraft, setWidthDraft] = useState(String(size.width));
  const [heightDraft, setHeightDraft] = useState(String(size.height));

  const n = items.length;
  const layouts = useMemo(() => layoutsForCount(n), [n]);

  useEffect(() => {
    setLayout(defaultLayout(n));
  }, [n]);

  const applySize = (next: { width: number; height: number }) => {
    setSize(next);
    setWidthDraft(String(next.width));
    setHeightDraft(String(next.height));
  };

  const handleRatio = (next: AspectRatio) => {
    setRatio(next);
    applySize(sizeFromWidth(size.width, next));
  };

  const commitWidth = () => {
    const parsed = Number(widthDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setWidthDraft(String(size.width));
      return;
    }
    applySize(sizeFromWidth(parsed, ratio));
  };

  const commitHeight = () => {
    const parsed = Number(heightDraft);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setHeightDraft(String(size.height));
      return;
    }
    applySize(sizeFromHeight(parsed, ratio));
  };

  const handleExport = async () => {
    if (!layout || items.length === 0) return;
    setExporting(true);
    try {
      const blob = await exportCollagePng(items, layout, size.width, size.height);
      downloadBlob(blob, `collage-${size.width}x${size.height}.png`);
    } catch (err) {
      alert(err instanceof Error ? err.message : "导出失败");
    } finally {
      setExporting(false);
    }
  };

  const aspect = size.width / size.height;

  return (
    <div className="flex h-full flex-col">
      <div className={TOOLBAR}>
        <div className="flex items-center gap-3">
          <span className={TOOLBAR_LABEL}>比例</span>
          <SegmentedControl
            label="比例"
            value={ratio.id}
            options={ASPECT_RATIOS.map((r) => ({ value: r.id, label: r.label }))}
            onValueChange={(id) => {
              const next = ASPECT_RATIOS.find((r) => r.id === id);
              if (next) handleRatio(next);
            }}
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted">
          <span className={`${TOOLBAR_LABEL} mr-1`}>分辨率</span>
          <Field
            type="number"
            min={1}
            aria-label="宽度"
            value={widthDraft}
            onChange={(e) => setWidthDraft(e.target.value)}
            onBlur={commitWidth}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            className="w-20"
          />
          <span className="font-display text-base text-faint">×</span>
          <Field
            type="number"
            min={1}
            aria-label="高度"
            value={heightDraft}
            onChange={(e) => setHeightDraft(e.target.value)}
            onBlur={commitHeight}
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
            }}
            className="w-20"
          />
          <div className="ml-2 flex gap-4">
            {WIDTH_PRESETS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => applySize(sizeFromWidth(w, ratio))}
                className={`tabular-nums tracking-wider underline-offset-4 transition-colors hover:underline ${
                  size.width === w ? "text-gold" : "text-muted hover:text-gold"
                }`}
              >
                {w} 宽
              </button>
            ))}
          </div>
        </div>
        {layouts.length > 0 && layout && (
          <label className="flex items-center gap-3 text-xs text-muted">
            <span className={TOOLBAR_LABEL}>布局</span>
            <Select
              value={layoutKey(layout)}
              onChange={(e) => {
                const next = layouts.find((l) => layoutKey(l) === e.target.value);
                if (next) setLayout(next);
              }}
              className="max-w-56"
            >
              {layouts.map((l) => (
                <option key={layoutKey(l)} value={layoutKey(l)}>
                  {layoutOptionLabel(l, n)}
                </option>
              ))}
            </Select>
          </label>
        )}
        <Button
          variant="primary"
          disabled={!layout || items.length === 0 || exporting}
          onClick={handleExport}
          className="ml-auto"
        >
          {exporting ? "导出中…" : "导出 PNG"}
        </Button>
      </div>
      <div className="min-h-0 flex-1 p-8">
        {items.length === 0 || !layout ? (
          <EmptyState title="请选择图片" hint="在左侧列表勾选要拼入的图片，顺序即格子顺序" />
        ) : (
          <CollageCanvas items={items} layout={layout} aspect={aspect} />
        )}
      </div>
    </div>
  );
}

function CollageCanvas({
  items,
  layout,
  aspect,
}: {
  items: ImageItem[];
  layout: GridLayout;
  aspect: number;
}) {
  const { ref, box } = useFitBox(aspect);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [images, setImages] = useState<Map<string, HTMLImageElement>>(new Map());

  useEffect(() => {
    let cancelled = false;
    const urls = [...new Set(items.map((i) => i.url))];
    Promise.all(urls.map(async (url) => [url, await loadElement(url)] as const)).then((entries) => {
      if (!cancelled) setImages(new Map(entries));
    });
    return () => {
      cancelled = true;
    };
  }, [items]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !box) return;
    const dpr = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(box.width * dpr));
    const height = Math.max(1, Math.round(box.height * dpr));
    canvas.width = width;
    canvas.height = height;
    canvas.style.width = `${box.width}px`;
    canvas.style.height = `${box.height}px`;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawCollage(ctx, width, height, items, images, layout, { gridLines: true });
  }, [box, items, images, layout]);

  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center">
      {box && <canvas ref={canvasRef} className="block bg-black outline outline-line" />}
    </div>
  );
}
