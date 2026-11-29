import { ArrowDown, ArrowUp, Copy, ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import SlideCanvas from "@/components/editor/SlideCanvas";
import { LAYOUTS } from "@/lib/deck";
import { cn } from "@/lib/utils";

export default function SlideCard({
  slide,
  index,
  total,
  selected,
  onSelect,
  onPatch,
  onDuplicate,
  onRemove,
  onMove,
  onPickImage,
  theme,
  accent,
  direction,
  registerNode,
}) {
  const layoutLabel = LAYOUTS.find((layout) => layout.key === slide.layout)?.label || slide.layout;

  return (
    <article
      id={`slide-${slide.id}`}
      onClick={onSelect}
      className={cn(
        "overflow-hidden rounded-xl border bg-card transition-colors",
        selected ? "border-primary shadow-[0_0_0_1px_rgba(37,99,235,0.5)]" : "border-border hover:border-border/80",
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 px-2.5 py-1.5">
        <span className="flex min-w-0 items-center gap-2 text-[0.7rem] text-muted-foreground">
          <span className="font-heading text-xs font-bold text-white">{index + 1}</span>
          <span className="truncate">{layoutLabel}</span>
        </span>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(event) => { event.stopPropagation(); onMove(-1); }} disabled={index === 0} aria-label="Mover para cima">
            <ArrowUp className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(event) => { event.stopPropagation(); onMove(1); }} disabled={index === total - 1} aria-label="Mover para baixo">
            <ArrowDown className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(event) => { event.stopPropagation(); onPickImage(); }} aria-label="Inserir imagem">
            <ImagePlus className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(event) => { event.stopPropagation(); onDuplicate(); }} aria-label="Duplicar cartão">
            <Copy className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={(event) => { event.stopPropagation(); onRemove(); }} aria-label="Eliminar cartão">
            <Trash2 className="h-3.5 w-3.5 text-destructive" />
          </Button>
        </div>
      </div>
      <div
        ref={(node) => registerNode(slide.id, node)}
        className="relative"
      >
        <SlideCanvas
          slide={slide}
          theme={theme}
          accent={accent}
          direction={direction}
          editable
          onPatch={onPatch}
          index={index}
          total={total}
          selected={false}
        />
      </div>
    </article>
  );
}