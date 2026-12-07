import { useMemo, useState } from "react";
import type { CompareMode, Crop, ImageItem, ToolId } from "@/types";
import { composeCrop, loadImageItem, randomId } from "@/lib/images";
import { usePasteImages } from "@/hooks/use-paste-images";
import { useWindowFileDrop } from "@/hooks/use-window-file-drop";
import { AddImages } from "@/components/add-images";
import { FileDropOverlay } from "@/components/file-drop-overlay";
import { ImageList } from "@/components/image-list";
import { PreviewArea } from "@/components/preview-area";
import { CropEditor } from "@/components/crop-editor";
import { CollageArea } from "@/components/collage-area";
import { SectionLabel } from "@/components/section-label";
import { IconGithub } from "./components/icons";

const TOOLS: { id: ToolId; label: string }[] = [
  { id: "compare", label: "修图对比" },
  { id: "collage", label: "拼图" },
];

function App() {
  const [tool, setTool] = useState<ToolId>("compare");
  const [items, setItems] = useState<ImageItem[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mode, setMode] = useState<CompareMode>("divider");
  const [cropping, setCropping] = useState(false);

  const a = items.find((i) => i.id === selectedIds[0]) ?? null;
  const b = items.find((i) => i.id === selectedIds[1]) ?? null;
  const selectedItems = useMemo(
    () =>
      selectedIds
        .map((id) => items.find((i) => i.id === id))
        .filter((i): i is ImageItem => i != null),
    [selectedIds, items],
  );

  const handleAdd = async (files: File[]) => {
    const results = await Promise.allSettled(files.map(loadImageItem));
    const loaded = results
      .filter((r): r is PromiseFulfilledResult<ImageItem> => r.status === "fulfilled")
      .map((r) => r.value);
    if (loaded.length > 0) {
      setItems((prev) => [...prev, ...loaded]);
      if (tool === "collage") {
        setSelectedIds((prev) => [...prev, ...loaded.map((i) => i.id)]);
      }
    }
    const failed = results.length - loaded.length;
    if (failed > 0) alert(`有 ${failed} 个文件无法作为图片加载`);
  };

  usePasteImages(handleAdd);
  const fileDragActive = useWindowFileDrop(handleAdd);

  const handleToggle = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (tool === "compare" && prev.length >= 2) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleRemove = (id: string) => {
    setItems((prev) => {
      const removed = prev.find((i) => i.id === id);
      const next = prev.filter((i) => i.id !== id);
      if (removed && !next.some((i) => i.url === removed.url)) {
        URL.revokeObjectURL(removed.url);
      }
      return next;
    });
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    if (selectedIds.includes(id)) setCropping(false);
  };

  const handleToolChange = (next: ToolId) => {
    if (next === tool) return;
    setCropping(false);
    setTool(next);
    setSelectedIds(next === "collage" ? items.map((i) => i.id) : []);
  };

  const handleCropConfirm = (rel: Crop) => {
    if (!a || !b) return;
    const makeCopy = (src: ImageItem): ImageItem => ({
      ...src,
      id: randomId(),
      name: `${src.name} (裁剪)`,
      crop: composeCrop(src.crop, rel),
    });
    const copyA = makeCopy(a);
    const copyB = makeCopy(b);
    setItems((prev) => [...prev, copyA, copyB]);
    setSelectedIds([copyA.id, copyB.id]);
    setCropping(false);
  };

  return (
    <div className="flex h-full flex-col bg-page text-ink">
      <header className="flex h-16 shrink-0 items-stretch gap-12 border-b border-line px-8">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-2 w-2 rotate-45 bg-gold" />
          <h1 className="font-serif text-lg font-medium tracking-[0.12em] text-ink">鉴影</h1>
        </div>
        <nav className="flex items-stretch gap-8">
          {TOOLS.map((t) => (
            <button
              key={t.id}
              type="button"
              aria-current={tool === t.id ? "page" : undefined}
              onClick={() => handleToolChange(t.id)}
              className={`-mb-px border-b font-serif text-[15px] tracking-[0.2em] transition-colors cursor-pointer ${
                tool === t.id ? "border-gold text-gold" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <a className="text-muted hover:text-ink transition-colors" href="https://github.com/Dreamer-Paul/Photo-Tools" target="_blank" rel="noopener noreferrer" title="GitHub">
            <IconGithub className="h-6 w-6" />
          </a>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-80 shrink-0 flex-col border-r border-line bg-panel">
          <section className="border-b border-line px-6 py-6">
            <SectionLabel>添加图片</SectionLabel>
            <AddImages onAdd={handleAdd} />
          </section>
          <section className="flex min-h-0 flex-1 flex-col px-6 py-6">
            <SectionLabel>
              {tool === "compare" ? "选择图片 · 勾选两张进行对比" : "选择图片 · 勾选要拼入的图片"}
            </SectionLabel>
            <div className="min-h-0 flex-1 overflow-y-auto">
              <ImageList
                items={items}
                selectedIds={selectedIds}
                onToggle={handleToggle}
                onRemove={handleRemove}
                badgeMode={tool === "collage" ? "collage" : "compare"}
              />
            </div>
          </section>
        </aside>

        <main className="min-w-0 flex-1">
          {tool === "collage" ? (
            <CollageArea items={selectedItems} />
          ) : cropping && a && b ? (
            <CropEditor a={a} b={b} onConfirm={handleCropConfirm} onCancel={() => setCropping(false)} />
          ) : (
            <PreviewArea a={a} b={b} mode={mode} onModeChange={setMode} onCrop={() => setCropping(true)} />
          )}
        </main>
      </div>
      <FileDropOverlay active={fileDragActive} />
    </div>
  );
}

export default App;
