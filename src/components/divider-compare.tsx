import { useRef, useState } from "react";
import type { ImageItem } from "@/types";
import { clamp, croppedSize } from "@/lib/images";
import { useFitBox } from "@/hooks/use-fit-box";
import { CroppedImage } from "@/components/cropped-image";
import { IMAGE_TAG } from "@/lib/styles";

export function DividerCompare({ a, b }: { a: ImageItem; b: ImageItem }) {
  const [pos, setPos] = useState(50);
  const dragging = useRef(false);
  const stageRef = useRef<HTMLDivElement>(null);

  const { width, height } = croppedSize(a);
  const { ref, box } = useFitBox(width / height);

  const updateFromX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos(clamp(((clientX - rect.left) / rect.width) * 100, 0, 100));
  };

  return (
    <div ref={ref} className="flex h-full w-full items-center justify-center">
      {box && (
        <div
          ref={stageRef}
          className="checkerboard relative touch-none overflow-hidden outline outline-line select-none"
          style={{ width: box.width, height: box.height }}
          onPointerDown={(e) => {
            dragging.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            updateFromX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (dragging.current) updateFromX(e.clientX);
          }}
          onPointerUp={() => {
            dragging.current = false;
          }}
        >
          <CroppedImage item={b} />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <CroppedImage item={a} />
          </div>

          <span className={`${IMAGE_TAG} left-3 max-w-[40%]`}>A · {a.name}</span>
          <span className={`${IMAGE_TAG} right-3 max-w-[40%]`}>B · {b.name}</span>

          <div
            className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-gold shadow-[0_0_6px_rgba(0,0,0,0.7)]"
            style={{ left: `${pos}%` }}
          >
            <div className="absolute top-1/2 left-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rotate-45 cursor-ew-resize border border-gold bg-page shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
              <div className="absolute inset-1.5 bg-gold" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
