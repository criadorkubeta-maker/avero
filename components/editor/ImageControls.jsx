import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ImagePlus, Loader2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IMAGE_ROLES, suggestImagePrompt } from "@/lib/design-engine";
import { generateImageAsset } from "@/lib/server-fns";

function Control({ label, value, min, max, step, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[0.7rem] text-muted-foreground">
        <span>{label}</span>
        <span className="tabular-nums text-white">{Math.round(value * 100)}%</span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([next]) => onChange(next)}
        className="mt-1.5"
      />
    </div>
  );
}

export default function ImageControls({ content, project, onPatch, onPickImage }) {
  const [generating, setGenerating] = useState(false);
  const generate = useServerFn(generateImageAsset);
  const style = content.image_style || {};
  const setStyle = (patch) => onPatch({ image_style: { ...style, ...patch } });
  const role = content.image_role || (content.image_url ? "lateral" : "nenhuma");

  async function generateSuggested() {
    setGenerating(true);
    try {
      const result = await generate({ data: { prompt: suggestImagePrompt({ content }, project) } });
      onPatch({ image_url: result.asset.file_url, image_role: role === "nenhuma" ? "apoio" : role });
      toast.success("Imagem gerada e aplicada.");
    } catch (error) {
      toast.error(error.message || "Não foi possível gerar a imagem.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section className="space-y-3">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">Imagem do cartão</Label>
      <Select value={role} onValueChange={(value) => onPatch({ image_role: value })}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {IMAGE_ROLES.map((option) => (
            <SelectItem key={option.key} value={option.key}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {content.image_url ? (
        <div className="space-y-3">
          <img src={content.image_url} alt="" className="aspect-video w-full rounded-lg object-cover" />
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" className="flex-1" onClick={onPickImage}>
              Substituir
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onPatch({ image_url: "", image_caption: "" })}
              aria-label="Remover imagem"
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
          <Input
            value={content.image_caption || ""}
            onChange={(event) => onPatch({ image_caption: event.target.value })}
            placeholder="Legenda da imagem"
          />
          <div className="space-y-3 rounded-lg border border-border p-3">
            <p className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted-foreground">Enquadramento</p>
            <Control label="Ponto focal horizontal" value={style.focalX ?? 0.5} min={0} max={1} step={0.05} onChange={(v) => setStyle({ focalX: v })} />
            <Control label="Ponto focal vertical" value={style.focalY ?? 0.5} min={0} max={1} step={0.05} onChange={(v) => setStyle({ focalY: v })} />
            <Control label="Zoom" value={style.zoom ?? 1} min={0.8} max={2} step={0.05} onChange={(v) => setStyle({ zoom: v })} />
            <Control label="Opacidade" value={style.opacity ?? 1} min={0.2} max={1} step={0.05} onChange={(v) => setStyle({ opacity: v })} />
            <Control label="Brilho" value={style.brightness ?? 1} min={0.6} max={1.4} step={0.05} onChange={(v) => setStyle({ brightness: v })} />
            <Control label="Contraste" value={style.contrast ?? 1} min={0.6} max={1.4} step={0.05} onChange={(v) => setStyle({ contrast: v })} />
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Button type="button" variant="outline" className="w-full gap-2" onClick={onPickImage}>
            <ImagePlus className="h-4 w-4" /> Escolher imagem
          </Button>
          <Button type="button" variant="secondary" className="w-full gap-2" disabled={generating} onClick={generateSuggested}>
            {generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {generating ? "A gerar…" : "Gerar imagem adequada ao cartão"}
          </Button>
          <p className="text-[0.68rem] leading-relaxed text-muted-foreground">
            A AVERO sugere uma imagem só quando esta acrescenta informação ao conteúdo.
          </p>
        </div>
      )}
    </section>
  );
}