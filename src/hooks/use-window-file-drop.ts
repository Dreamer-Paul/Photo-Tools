import { useEffect, useState } from "react";
import { useLatest } from "@/hooks/use-latest";

const AWAY_MS = 800;

function isFileDrag(event: DragEvent): boolean {
  const types = event.dataTransfer?.types;
  if (!types) return false;
  return Array.from(types).some((type) => type === "Files" || type === "application/x-moz-file");
}

function imageFiles(data: DataTransfer | null): File[] {
  if (!data) return [];
  return Array.from(data.files).filter((file) => file.type.startsWith("image/"));
}

/**
 * 在 window 上接管从系统拖入的文件，避免落在页面空白处时被浏览器直接打开。
 * 覆盖层不接收指针，所以进出深度要在这里计数；子元素之间的 leave/enter 会先排到下一帧再收起。
 */
export function useWindowFileDrop(onAdd: (files: File[]) => void, enabled = true) {
  const onAddRef = useLatest(onAdd);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let depth = 0;
    let hideFrame = 0;
    let awayTimer = 0;
    let shown = false;
    let fromPage = false;

    const cancelHide = () => {
      if (hideFrame === 0) return;
      cancelAnimationFrame(hideFrame);
      hideFrame = 0;
    };

    const clearAway = () => {
      if (awayTimer === 0) return;
      window.clearTimeout(awayTimer);
      awayTimer = 0;
    };

    const hide = () => {
      cancelHide();
      clearAway();
      depth = 0;
      if (!shown) return;
      shown = false;
      setActive(false);
    };

    const armAway = () => {
      clearAway();
      awayTimer = window.setTimeout(() => {
        awayTimer = 0;
        depth = 0;
        hide();
      }, AWAY_MS);
    };

    const show = () => {
      cancelHide();
      armAway();
      if (shown) return;
      shown = true;
      setActive(true);
    };

    const scheduleHide = () => {
      if (hideFrame !== 0) return;
      hideFrame = requestAnimationFrame(() => {
        hideFrame = 0;
        if (depth <= 0) hide();
      });
    };

    const onDragStart = () => {
      fromPage = true;
    };

    const onDragEnter = (event: DragEvent) => {
      if (fromPage || !isFileDrag(event)) return;
      event.preventDefault();
      depth += 1;
      show();
    };

    const onDragOver = (event: DragEvent) => {
      if (fromPage || (!isFileDrag(event) && !shown)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      if (isFileDrag(event)) show();
    };

    const onDragLeave = (event: DragEvent) => {
      if (fromPage || (depth === 0 && !shown)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0 || event.relatedTarget == null) {
        depth = 0;
        scheduleHide();
      }
    };

    const onDrop = (event: DragEvent) => {
      if (fromPage || (!isFileDrag(event) && !shown)) return;
      event.preventDefault();
      const files = imageFiles(event.dataTransfer);
      hide();
      if (files.length > 0) onAddRef.current(files);
    };

    const onDragEnd = () => {
      fromPage = false;
      hide();
    };

    window.addEventListener("dragstart", onDragStart, true);
    window.addEventListener("dragenter", onDragEnter, true);
    window.addEventListener("dragover", onDragOver, true);
    window.addEventListener("dragleave", onDragLeave, true);
    window.addEventListener("drop", onDrop, true);
    window.addEventListener("dragend", onDragEnd, true);

    return () => {
      cancelHide();
      clearAway();
      window.removeEventListener("dragstart", onDragStart, true);
      window.removeEventListener("dragenter", onDragEnter, true);
      window.removeEventListener("dragover", onDragOver, true);
      window.removeEventListener("dragleave", onDragLeave, true);
      window.removeEventListener("drop", onDrop, true);
      window.removeEventListener("dragend", onDragEnd, true);
    };
  }, [enabled, onAddRef]);

  return active;
}
