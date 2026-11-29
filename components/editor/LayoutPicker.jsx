import { LAYOUTS } from "@/lib/deck";
import { cn } from "@/lib/utils";

export default function LayoutPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {LAYOUTS.map((layout) => (
        <button
          key={layout.key}
          type="button"
          onClick={() => onChange(layout.key)}
          className={cn(
            "flex min-h-[64px] flex-col justify-center rounded-lg border border-border bg-secondary/60 px-3 py-2 text-left transition-colors hover:border-primary/60",
            value === layout.key && "border-primary bg-primary/15",
          )}
        >
          <span className="text-sm font-medium text-white">{layout.label}</span>
          <span className="text-[0.65rem] leading-tight text-muted-foreground">{layout.hint}</span>
        </button>
      ))}
    </div>
  );
}