import { ART_DIRECTIONS } from "@/lib/design-engine";
import { cn } from "@/lib/utils";

export default function ArtDirectionPicker({ value, onChange }) {
  return (
    <section>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">Direção artística</p>
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        {ART_DIRECTIONS.map((option) => (
          <button
            key={option.key}
            type="button"
            onClick={() => onChange(option.key)}
            className={cn(
              "rounded-lg border px-2 py-2 text-left text-[0.7rem] font-medium transition-colors",
              value === option.key ? "border-primary bg-primary/10 text-white" : "border-border text-muted-foreground hover:text-white",
            )}
          >
            <span className="block truncate">{option.label}</span>
            <span className="mt-0.5 block text-[0.6rem] font-normal text-muted-foreground">{option.density}</span>
          </button>
        ))}
      </div>
    </section>
  );
}