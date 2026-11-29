import { useEffect, useRef, useState } from "react";
import SlideLayouts, { palette } from "./SlideLayouts";
import { headingFont } from "@/lib/design-engine";

export default function SlideCanvas({ slide, theme, accent, direction, editable, onPatch, index, total, selected }) {
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);
  const colors = palette(theme);

  useEffect(() => {
    const element = wrapRef.current;
    if (!element) return;
    const update = () => setScale(element.clientWidth / 1280);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: "16 / 9", background: colors.bg }}
    >
      <div
        data-slide-inner
        style={{
          width: 1280,
          height: 720,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          background: colors.bg,
        }}
      >
        <div
          className="flex h-full w-full flex-col"
          style={{ padding: "64px 72px 40px", "--font-heading": headingFont(direction) }}
        >
          <div className="min-h-0 flex-1">
            <SlideLayouts
              content={slide.content}
              layout={slide.layout}
              theme={theme}
              accent={accent}
              editable={editable}
              onPatch={onPatch}
            />
          </div>
          <div className="mt-5 flex shrink-0 items-center justify-between" style={{ color: colors.sub }}>
            <span className="font-heading text-[13px] font-extrabold tracking-[0.3em]" style={{ color: colors.ink }}>
              AVERO
            </span>
            <span className="text-[13px] tabular-nums">
              {index + 1} / {total}
            </span>
          </div>
        </div>
      </div>
      {selected && <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-2 ring-primary" />}
    </div>
  );
}