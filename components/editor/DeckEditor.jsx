import { ArrowLeft, ChevronLeft, ChevronRight, Eye, ImagePlus, LayoutGrid, Loader2, Palette, Plus, Redo2, Share2, ShieldCheck, Undo2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ResponsiveSheet from "@/components/common/ResponsiveSheet";
import SlideCanvas from "@/components/editor/SlideCanvas";
import SlideCard from "@/components/editor/SlideCard";
import SlideInspector from "@/components/editor/SlideInspector";
import LayoutPicker from "@/components/editor/LayoutPicker";
import ImagePicker from "@/components/editor/ImagePicker";
import ExportMenu from "@/components/editor/ExportMenu";
import ShareDialog from "@/components/editor/ShareDialog";
import QualityPanel from "@/components/editor/QualityPanel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useDeck } from "@/lib/useDeck";
import { ACCENTS, THEMES } from "@/lib/deck";
import { auditDeck, directionOf } from "@/lib/design-engine";
import { refineSlide } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

const statusLabel = { saved: "Guardado", saving: "A guardar…", error: "Erro ao guardar" };

export default function DeckEditor({ projectId }) {
  const deck = useDeck(projectId);
  const [selectedId, setSelectedId] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [imageSlideId, setImageSlideId] = useState(null);
  const [previewIndex, setPreviewIndex] = useState(null);
  const [title, setTitle] = useState("");
  const [refining, setRefining] = useState(false);
  const refine = useServerFn(refineSlide);
  const nodesRef = useRef(new Map());

  const project = deck.project;
  const slides = deck.slides;
  const selected = slides.find((slide) => slide.id === selectedId) || slides[0] || null;
  const theme = project?.theme || "claro";
  const accent = project?.accent || "#2563EB";
  const direction = project?.art_direction || "empresarial";
  const issues = useMemo(() => auditDeck(slides, { theme, accent }), [slides, theme, accent]);

  useEffect(() => {
    if (project?.title && title === "") setTitle(project.title);
  }, [project?.title, title]);

  function registerNode(id, node) {
    if (node) nodesRef.current.set(id, node);
    else nodesRef.current.delete(id);
  }

  function getNodes() {
    return slides
      .map((slide) => nodesRef.current.get(slide.id)?.querySelector("[data-slide-inner]"))
      .filter(Boolean);
  }

  async function saveTitle() {
    const value = title.trim();
    if (!value || value === project?.title) return;
    try {
      await base44.entities.Project.update(projectId, { title: value });
      deck.setProject((previous) => ({ ...previous, title: value }));
    } catch {
      toast.error("Não foi possível mudar o título.");
    }
  }

  async function updateProject(patch) {
    deck.setProject((previous) => ({ ...previous, ...patch }));
    try {
      await base44.entities.Project.update(projectId, patch);
    } catch {
      toast.error("Não foi possível guardar as definições visuais.");
    }
  }

  function applyFixes(list) {
    const projectPatch = {};
    const bySlide = new Map();
    list.forEach((issue) => {
      if (!issue?.fix) return;
      if (issue.fix.project) Object.assign(projectPatch, issue.fix.project);
      if (!issue.slideId) return;
      const entry = bySlide.get(issue.slideId) || { slideId: issue.slideId, content: {} };
      Object.assign(entry.content, issue.fix.content || {});
      if (issue.fix.layout) entry.layout = issue.fix.layout;
      bySlide.set(issue.slideId, entry);
    });
    if (Object.keys(projectPatch).length) updateProject(projectPatch);
    deck.applyChanges(Array.from(bySlide.values()));
  }

  function applyFix(issue) {
    if (!issue?.fix) return;
    applyFixes([issue]);
  }

  function fixAll() {
    const fixable = issues.filter((issue) => issue.fix);
    applyFixes(fixable);
    toast.success(`${fixable.length} correções aplicadas.`);
  }

  function changeDirection(key) {
    const next = directionOf(key);
    updateProject({ art_direction: key, theme: next.theme, accent: next.accent });
  }

  async function handleRefine(action) {
    if (!selected) return;
    setRefining(true);
    try {
      const result = await refine({
        data: { project_id: projectId, slide_id: selected.id, action, instruction: "" },
      });
      deck.replaceSlide(selected.id, { layout: result.layout, content: result.content });
      toast.success("Cartão atualizado. Pode desfazer se preferir o anterior.", {
        action: { label: "Desfazer", onClick: () => deck.undo() },
      });
    } catch (error) {
      toast.error(error.message || "Não foi possível atualizar o cartão.");
    } finally {
      setRefining(false);
    }
  }

  async function addSlide(layout) {
    const id = await deck.addSlide(layout);
    setSelectedId(id);
    setSheet(null);
    setTimeout(() => document.getElementById(`slide-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  }

  if (deck.loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> A abrir o projeto…
      </div>
    );
  }

  if (deck.error || !project) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 text-center">
        <p className="font-heading text-lg font-bold text-white">Não foi possível abrir o projeto</p>
        <p className="mt-2 text-sm text-muted-foreground">{deck.error || "Projeto indisponível."}</p>
        <Button asChild className="mt-4">
          <Link to="/projetos">Voltar aos projetos</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="-mx-4 -mt-5 sm:-mx-6">
      <div className="sticky top-16 z-20 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 sm:px-4">
          <Button asChild variant="ghost" size="icon" className="h-10 w-10 shrink-0" aria-label="Voltar">
            <Link to="/projetos">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            onBlur={saveTitle}
            className="h-10 min-w-0 flex-1 border-transparent bg-transparent px-1 font-heading text-sm font-bold text-white focus-visible:border-border sm:text-base"
            aria-label="Título do projeto"
          />
          <span className={cn("hidden text-[0.7rem] sm:inline", deck.status === "error" ? "text-destructive" : "text-muted-foreground")}>
            {statusLabel[deck.status]}
          </span>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={deck.undo} disabled={!deck.canUndo} aria-label="Desfazer">
              <Undo2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={deck.redo} disabled={!deck.canRedo} aria-label="Refazer">
              <Redo2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setSheet("share")} aria-label="Partilhar">
              <Share2 className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="relative h-9 w-9" onClick={() => setSheet("review")} aria-label="Revisão de qualidade">
              <ShieldCheck className="h-4 w-4" />
              {issues.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[0.6rem] font-bold text-white">
                  {issues.length}
                </span>
              )}
            </Button>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setPreviewIndex(0)} aria-label="Pré-visualizar">
              <Eye className="h-4 w-4" />
            </Button>
            <ExportMenu getNodes={getNodes} title={project.title} />
          </div>
        </div>
      </div>

      <div className="grid gap-4 px-3 py-4 sm:px-4 lg:grid-cols-[176px_minmax(0,1fr)_300px]">
        <aside className="hidden lg:block">
          <div className="sticky top-[132px] space-y-1.5">
            <p className="px-1 pb-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Páginas ({slides.length})
            </p>
            <div className="max-h-[calc(100vh-260px)] space-y-1 overflow-y-auto pr-1">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(slide.id);
                    document.getElementById(`slide-${slide.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg border px-2 py-2 text-left text-[0.72rem]",
                    selected?.id === slide.id ? "border-primary/60 bg-primary/10 text-white" : "border-border bg-card/60 text-muted-foreground",
                  )}
                >
                  <span className="font-heading text-[0.7rem] font-bold">{index + 1}</span>
                  <span className="truncate">{slide.content.title || "Sem título"}</span>
                </button>
              ))}
            </div>
            <Button variant="outline" className="w-full gap-1.5" onClick={() => setSheet("layout")}>
              <Plus className="h-4 w-4" /> Adicionar
            </Button>
          </div>
        </aside>

        <div className="min-w-0 space-y-3">
          {slides.map((slide, index) => (
            <SlideCard
              key={slide.id}
              slide={slide}
              index={index}
              total={slides.length}
              selected={selected?.id === slide.id}
              onSelect={() => setSelectedId(slide.id)}
              onPatch={(patch) => deck.updateContent(slide.id, patch)}
              onDuplicate={() => deck.duplicateSlide(slide.id)}
              onRemove={() => deck.removeSlide(slide.id)}
              onMove={(direction) => deck.moveSlide(slide.id, direction)}
              onPickImage={() => {
                setImageSlideId(slide.id);
                setSheet("image");
              }}
              theme={theme}
              accent={accent}
              direction={direction}
              registerNode={registerNode}
            />
          ))}

          <button
            type="button"
            onClick={() => setSheet("layout")}
            className="flex min-h-[72px] w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border text-sm text-muted-foreground transition-colors hover:border-primary/60 hover:text-white"
          >
            <Plus className="h-4 w-4" /> Adicionar cartão
          </button>

          <div className="flex items-center justify-between px-1 pb-2 text-[0.7rem] text-muted-foreground lg:hidden">
            <span>{statusLabel[deck.status]}</span>
            <button type="button" onClick={() => setSheet("inspector")} className="font-medium text-accent">
              Editar design
            </button>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-[132px] max-h-[calc(100vh-160px)] overflow-y-auto rounded-xl border border-border bg-card p-4">
            {selected ? (
              <SlideInspector
                slide={selected}
                project={{ ...project, theme, accent }}
                direction={direction}
                onDirection={changeDirection}
                onRefine={handleRefine}
                refining={refining}
                onPatch={(patch) => deck.updateContent(selected.id, patch)}
                onLayout={(layout) => deck.changeLayout(selected.id, layout)}
                theme={theme}
                accent={accent}
                onTheme={(value) => updateProject({ theme: value })}
                onAccent={(value) => updateProject({ accent: value })}
                onPickImage={() => {
                  setImageSlideId(selected.id);
                  setSheet("image");
                }}
              />
            ) : (
              <p className="text-sm text-muted-foreground">Adicione um cartão para começar.</p>
            )}
          </div>
        </aside>
      </div>

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-border/80 avero-glass px-2 py-2 lg:hidden">
        <div className="flex items-center justify-around">
          {[
            { key: "layout", label: "Cartão", icon: Plus },
            { key: "inspector", label: "Design", icon: Palette },
            { key: "image", label: "Imagem", icon: ImagePlus },
            { key: "preview", label: "Ver", icon: Eye },
          ].map((action) => (
            <button
              key={action.key}
              type="button"
              onClick={() => {
                if (action.key === "preview") setPreviewIndex(0);
                else if (action.key === "image") {
                  setImageSlideId(selected?.id);
                  setSheet("image");
                } else setSheet(action.key);
              }}
              className="flex min-h-[44px] min-w-[64px] flex-col items-center justify-center gap-1 rounded-lg text-[0.65rem] text-muted-foreground"
            >
              <action.icon className="h-4 w-4" />
              {action.label}
            </button>
          ))}
        </div>
      </div>

      <ResponsiveSheet open={sheet === "layout"} onOpenChange={(open) => !open && setSheet(null)} title="Escolher layout" description="Onze formas de compor o cartão.">
        <LayoutPicker value={null} onChange={(layout) => addSlide(layout)} />
        <Button variant="outline" className="mt-3 w-full gap-2" onClick={() => addSlide("texto")}>
          <Plus className="h-4 w-4" /> Adicionar cartão de texto
        </Button>
      </ResponsiveSheet>

      <ResponsiveSheet
        open={sheet === "image"}
        onOpenChange={(open) => !open && setSheet(null)}
        title="Imagens"
        description="Biblioteca, carregamento ou geração por IA."
      >
        <ImagePicker
          onSelect={(url) => {
            const target = slides.find((slide) => slide.id === imageSlideId);
            if (target?.layout === "galeria") {
              deck.updateContent(target.id, { gallery: [...(target.content.gallery || []), { url, caption: "" }] });
            } else if (imageSlideId) {
              deck.updateContent(imageSlideId, { image_url: url });
            }
            setSheet(null);
          }}
        />
      </ResponsiveSheet>

      <ResponsiveSheet open={sheet === "share"} onOpenChange={(open) => !open && setSheet(null)} title="Partilhar projeto">
        <ShareDialog projectId={projectId} open={sheet === "share"} />
      </ResponsiveSheet>

      <ResponsiveSheet
        open={sheet === "review"}
        onOpenChange={(open) => !open && setSheet(null)}
        title="Revisão de qualidade"
        description="Verificação de textos, imagens, contraste, repetição e mobile."
      >
        <QualityPanel
          issues={issues}
          onFix={applyFix}
          onFixAll={fixAll}
          onGoTo={(slideId) => {
            setSelectedId(slideId);
            setSheet(null);
            setTimeout(() => document.getElementById(`slide-${slideId}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
          }}
        />
      </ResponsiveSheet>

      <ResponsiveSheet open={sheet === "inspector"} onOpenChange={(open) => !open && setSheet(null)} title="Design do cartão">
        {selected && (
          <SlideInspector
            slide={selected}
            project={{ ...project, theme, accent }}
            direction={direction}
            onDirection={changeDirection}
            onRefine={handleRefine}
            refining={refining}
            onPatch={(patch) => deck.updateContent(selected.id, patch)}
            onLayout={(layout) => deck.changeLayout(selected.id, layout)}
            theme={theme}
            accent={accent}
            onTheme={(value) => updateProject({ theme: value })}
            onAccent={(value) => updateProject({ accent: value })}
            onPickImage={() => {
              setImageSlideId(selected.id);
              setSheet("image");
            }}
          />
        )}
        <div className="mt-4 grid grid-cols-3 gap-2">
          {THEMES.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => updateProject({ theme: option.key })}
              className={cn("rounded-lg border px-2 py-2 text-xs", theme === option.key ? "border-primary text-white" : "border-border text-muted-foreground")}
              style={{ background: option.bg }}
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
              onClick={() => updateProject({ accent: color })}
              aria-label={`Cor ${color}`}
              className={cn("h-8 w-8 rounded-full border-2", accent === color ? "border-white" : "border-transparent")}
              style={{ background: color }}
            />
          ))}
        </div>
      </ResponsiveSheet>

      <Dialog open={previewIndex !== null} onOpenChange={(open) => !open && setPreviewIndex(null)}>
        <DialogContent className="max-w-[96vw] border-border bg-[#090C10] p-3 sm:max-w-5xl">
          <div className="flex items-center justify-between gap-2 pb-2">
            <p className="truncate font-heading text-sm font-bold text-white">
              {slides[previewIndex || 0]?.content?.title || project.title}
            </p>
            <Button variant="ghost" size="icon" className="h-9 w-9" onClick={() => setPreviewIndex(null)} aria-label="Fechar pré-visualização">
              <X className="h-4 w-4" />
            </Button>
          </div>
          {slides[previewIndex || 0] && (
            <SlideCanvas
              slide={slides[previewIndex || 0]}
              theme={theme}
              accent={accent}
              direction={direction}
              editable={false}
              index={previewIndex || 0}
              total={slides.length}
            />
          )}
          <div className="flex items-center justify-between pt-2">
            <Button variant="outline" size="icon" onClick={() => setPreviewIndex(Math.max(0, (previewIndex || 0) - 1))} aria-label="Anterior">
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-xs text-muted-foreground">
              {(previewIndex || 0) + 1} de {slides.length}
            </span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setPreviewIndex(Math.min(slides.length - 1, (previewIndex || 0) + 1))}
              aria-label="Seguinte"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}