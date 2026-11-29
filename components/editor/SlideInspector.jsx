import { Loader2, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import LayoutPicker from "@/components/editor/LayoutPicker";
import ArtDirectionPicker from "@/components/editor/ArtDirectionPicker";
import ImageControls from "@/components/editor/ImageControls";
import { ACCENTS, THEMES } from "@/lib/deck";
import { cn } from "@/lib/utils";

function Row({ children, onRemove }) {
  return (
    <div className="flex items-start gap-1.5">
      <div className="min-w-0 flex-1 space-y-1.5">{children}</div>
      <Button type="button" variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={onRemove} aria-label="Remover linha">
        <Trash2 className="h-3.5 w-3.5 text-destructive" />
      </Button>
    </div>
  );
}

export default function SlideInspector({
  slide,
  project,
  direction,
  onDirection,
  onRefine,
  refining,
  onPatch,
  onLayout,
  theme,
  accent,
  onTheme,
  onAccent,
  onPickImage,
}) {
  const content = slide.content;
  const updateList = (key, list) => onPatch({ [key]: list });

  return (
    <div className="space-y-6">
      <section>
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">Layout do cartão</Label>
        <div className="mt-2">
          <LayoutPicker value={slide.layout} onChange={onLayout} />
        </div>
      </section>

      <section className="space-y-2">
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">Assistente do cartão</Label>
        <div className="grid gap-1.5">
          {[
            { action: "melhorar", label: "Melhorar design", icon: Wand2 },
            { action: "reorganizar", label: "Reorganizar composição", icon: Sparkles },
            { action: "desenvolver", label: "Desenvolver conteúdo", icon: Sparkles },
          ].map((option) => (
            <Button
              key={option.action}
              type="button"
              variant="secondary"
              size="sm"
              className="justify-start gap-2"
              disabled={refining}
              onClick={() => onRefine(option.action)}
            >
              {refining ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <option.icon className="h-3.5 w-3.5" />}
              {option.label}
            </Button>
          ))}
        </div>
      </section>

      <ArtDirectionPicker value={direction} onChange={onDirection} />

      <section>
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">Tema da apresentação</Label>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {THEMES.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => onTheme(option.key)}
              className={cn(
                "rounded-lg border px-2 py-2 text-[0.7rem] font-medium",
                theme === option.key ? "border-primary text-white" : "border-border text-muted-foreground",
              )}
              style={{ background: option.bg, color: option.key === "claro" && theme !== option.key ? "#475569" : undefined }}
            >
              {option.label}
            </button>
          ))}
        </div>
        <div className="mt-3 flex gap-2">
          {ACCENTS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => onAccent(color)}
              aria-label={`Cor ${color}`}
              className={cn(
                "h-8 w-8 rounded-full border-2",
                accent === color ? "border-white" : "border-transparent",
              )}
              style={{ background: color }}
            />
          ))}
        </div>
      </section>

      <ImageControls content={content} project={project} onPatch={onPatch} onPickImage={onPickImage} />

      {slide.layout === "galeria" && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Imagens da galeria</Label>
          {(content.gallery || []).map((item, index) => (
            <Row
              key={index}
              onRemove={() => updateList("gallery", content.gallery.filter((_, i) => i !== index))}
            >
              <div className="flex gap-1.5">
                <img src={item.url} alt="" className="h-10 w-14 shrink-0 rounded object-cover" />
                <Input
                  value={item.caption || ""}
                  onChange={(event) => {
                    const next = [...content.gallery];
                    next[index] = { ...item, caption: event.target.value };
                    updateList("gallery", next);
                  }}
                  placeholder="Legenda"
                />
              </div>
            </Row>
          ))}
          <Button type="button" variant="outline" size="sm" className="w-full gap-1" onClick={onPickImage}>
            <Plus className="h-3.5 w-3.5" /> Adicionar imagem à galeria
          </Button>
        </section>
      )}

      {slide.layout === "tabela" && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Tabela</Label>
          <Input
            value={(content.table?.headers || []).join(" | ")}
            onChange={(event) =>
              onPatch({
                table: {
                  ...content.table,
                  headers: event.target.value.split("|").map((cell) => cell.trim()),
                },
              })
            }
            placeholder="Cabeçalho 1 | Cabeçalho 2"
          />
          <Textarea
            value={(content.table?.rows || []).map((row) => row.join(" | ")).join("\n")}
            onChange={(event) =>
              onPatch({
                table: {
                  ...content.table,
                  rows: event.target.value
                    .split("\n")
                    .filter((line) => line.trim())
                    .map((line) => line.split("|").map((cell) => cell.trim())),
                },
              })
            }
            rows={4}
            placeholder="Linha 1 | valor | valor"
          />
          <p className="text-[0.68rem] text-muted-foreground">Separe as células com | e cada linha com Enter.</p>
        </section>
      )}

      {slide.layout === "lista_numerada" && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Pontos</Label>
          {(content.bullets || []).map((bullet, index) => (
            <Row key={index} onRemove={() => updateList("bullets", content.bullets.filter((_, i) => i !== index))}>
              <Input
                value={bullet}
                onChange={(event) => {
                  const next = [...content.bullets];
                  next[index] = event.target.value;
                  updateList("bullets", next);
                }}
                placeholder={`Ponto ${index + 1}`}
              />
            </Row>
          ))}
          <Button type="button" variant="outline" size="sm" className="w-full gap-1" onClick={() => updateList("bullets", [...(content.bullets || []), "Novo ponto"])}>
            <Plus className="h-3.5 w-3.5" /> Adicionar ponto
          </Button>
        </section>
      )}

      {(slide.layout === "duas_colunas" || slide.layout === "comparacao") && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Colunas</Label>
          {(content.columns || []).map((column, index) => (
            <Row key={index} onRemove={() => updateList("columns", content.columns.filter((_, i) => i !== index))}>
              <Input
                value={column.title}
                onChange={(event) => {
                  const next = [...content.columns];
                  next[index] = { ...column, title: event.target.value };
                  updateList("columns", next);
                }}
                placeholder="Título da coluna"
              />
              <Textarea
                value={column.body}
                onChange={(event) => {
                  const next = [...content.columns];
                  next[index] = { ...column, body: event.target.value };
                  updateList("columns", next);
                }}
                rows={2}
                placeholder="Conteúdo"
              />
            </Row>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full gap-1"
            disabled={(content.columns || []).length >= 2}
            onClick={() => updateList("columns", [...(content.columns || []), { title: "Nova coluna", body: "" }])}
          >
            <Plus className="h-3.5 w-3.5" /> Adicionar coluna
          </Button>
        </section>
      )}

      {(slide.layout === "cronologia" || slide.layout === "funil") && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">
            {slide.layout === "funil" ? "Etapas do funil" : "Fases"}
          </Label>
          {(content.items || []).map((item, index) => (
            <Row key={index} onRemove={() => updateList("items", content.items.filter((_, i) => i !== index))}>
              <Input
                value={item.label}
                onChange={(event) => {
                  const next = [...content.items];
                  next[index] = { ...item, label: event.target.value };
                  updateList("items", next);
                }}
                placeholder="Etiqueta"
              />
              <div className="flex gap-1.5">
                <Input
                  value={item.value}
                  onChange={(event) => {
                    const next = [...content.items];
                    next[index] = { ...item, value: event.target.value };
                    updateList("items", next);
                  }}
                  placeholder={slide.layout === "funil" ? "%" : "Título"}
                />
                <Input
                  value={item.description}
                  onChange={(event) => {
                    const next = [...content.items];
                    next[index] = { ...item, description: event.target.value };
                    updateList("items", next);
                  }}
                  placeholder="Detalhe"
                />
              </div>
            </Row>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full gap-1"
            onClick={() => updateList("items", [...(content.items || []), { label: "Etapa", value: "", description: "" }])}
          >
            <Plus className="h-3.5 w-3.5" /> Adicionar
          </Button>
        </section>
      )}

      {slide.layout === "numeros" && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Indicadores</Label>
          {(content.stats || []).map((stat, index) => (
            <Row key={index} onRemove={() => updateList("stats", content.stats.filter((_, i) => i !== index))}>
              <div className="flex gap-1.5">
                <Input
                  value={stat.value}
                  onChange={(event) => {
                    const next = [...content.stats];
                    next[index] = { ...stat, value: event.target.value };
                    updateList("stats", next);
                  }}
                  placeholder="Valor"
                />
                <Input
                  value={stat.label}
                  onChange={(event) => {
                    const next = [...content.stats];
                    next[index] = { ...stat, label: event.target.value };
                    updateList("stats", next);
                  }}
                  placeholder="Etiqueta"
                />
              </div>
            </Row>
          ))}
          <Button type="button" variant="outline" size="sm" className="w-full gap-1" onClick={() => updateList("stats", [...(content.stats || []), { value: "[valor]", label: "Indicador" }])}>
            <Plus className="h-3.5 w-3.5" /> Adicionar indicador
          </Button>
        </section>
      )}

      {slide.layout === "citacao" && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Citação</Label>
          <Textarea
            value={content.quote?.text || ""}
            onChange={(event) => onPatch({ quote: { ...content.quote, text: event.target.value } })}
            rows={3}
            placeholder="Frase"
          />
          <Input
            value={content.quote?.author || ""}
            onChange={(event) => onPatch({ quote: { ...content.quote, author: event.target.value } })}
            placeholder="Autor"
          />
          <Input
            value={content.quote?.role || ""}
            onChange={(event) => onPatch({ quote: { ...content.quote, role: event.target.value } })}
            placeholder="Função"
          />
        </section>
      )}

      {slide.layout === "grafico" && (
        <section className="space-y-2">
          <Label className="text-xs uppercase tracking-wider text-muted-foreground">Dados do gráfico</Label>
          <Select
            value={content.chart?.type || "bar"}
            onValueChange={(value) => onPatch({ chart: { ...content.chart, type: value } })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bar">Barras</SelectItem>
              <SelectItem value="line">Linhas</SelectItem>
              <SelectItem value="pie">Circular</SelectItem>
            </SelectContent>
          </Select>
          {(content.chart?.series || []).map((point, index) => (
            <Row
              key={index}
              onRemove={() =>
                onPatch({ chart: { ...content.chart, series: content.chart.series.filter((_, i) => i !== index) } })
              }
            >
              <div className="flex gap-1.5">
                <Input
                  value={point.label}
                  onChange={(event) => {
                    const series = [...content.chart.series];
                    series[index] = { ...point, label: event.target.value };
                    onPatch({ chart: { ...content.chart, series } });
                  }}
                  placeholder="Etiqueta"
                />
                <Input
                  type="number"
                  value={point.value}
                  onChange={(event) => {
                    const series = [...content.chart.series];
                    series[index] = { ...point, value: Number(event.target.value) };
                    onPatch({ chart: { ...content.chart, series } });
                  }}
                  placeholder="0"
                  className="w-24"
                />
              </div>
            </Row>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full gap-1"
            onClick={() =>
              onPatch({
                chart: { ...content.chart, series: [...(content.chart?.series || []), { label: "Série", value: 0 }] },
              })
            }
          >
            <Plus className="h-3.5 w-3.5" /> Adicionar valor
          </Button>
          <Input
            value={content.chart?.source || ""}
            onChange={(event) => onPatch({ chart: { ...content.chart, source: event.target.value } })}
            placeholder="Fonte dos dados"
          />
          <p className="text-[0.68rem] leading-relaxed text-muted-foreground">
            Use apenas números que possui ou dados de uma fonte autorizada. Indique sempre a fonte.
          </p>
        </section>
      )}

      <section>
        <Label className="text-xs uppercase tracking-wider text-muted-foreground">Notas do orador</Label>
        <Textarea
          value={content.notes || ""}
          onChange={(event) => onPatch({ notes: event.target.value })}
          rows={3}
          placeholder="Notas privadas deste cartão"
          className="mt-2"
        />
      </section>
    </div>
  );
}