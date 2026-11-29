import { ArrowLeft, Download, FileText, Heading2, ImagePlus, List, Loader2, Plus, Table2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import ResponsiveSheet from "@/components/common/ResponsiveSheet";
import DocBlock from "@/components/docs/DocBlock";
import DocPage from "@/components/docs/DocPage";
import { docPageGroups } from "@/lib/composition";
import ImagePicker from "@/components/editor/ImagePicker";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { exportDocPdf, exportDocWord, parseDocBlocks } from "@/lib/export";

const statusLabel = { saved: "Guardado", saving: "A guardar…", error: "Erro ao guardar" };

export default function DocEditor({ projectId }) {
  const [project, setProject] = useState(null);
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("saved");
  const [title, setTitle] = useState("");
  const [imageIndex, setImageIndex] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const timer = useRef(null);
  const loadedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    base44.entities.Project.get(projectId)
      .then((record) => {
        if (cancelled) return;
        setProject(record);
        setTitle(record.title);
        setBlocks(parseDocBlocks(record.doc_content));
        setLoading(false);
        loadedRef.current = true;
        base44.entities.Project.update(projectId, { last_opened: new Date().toISOString() }).catch(() => {});
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message || "Não foi possível abrir o documento.");
        setLoading(false);
      });
    return () => {
      cancelled = true;
      clearTimeout(timer.current);
    };
  }, [projectId]);

  useEffect(() => {
    if (!loadedRef.current || !project) return;
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        await base44.entities.Project.update(projectId, {
          title: title.trim() || project.title,
          doc_content: JSON.stringify(blocks),
          page_count: docPageGroups(blocks).length,
        });
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    }, 800);
    return () => clearTimeout(timer.current);
  }, [blocks, title, project, projectId]);

  function updateBlock(index, next) {
    setBlocks((previous) => previous.map((block, position) => (position === index ? next : block)));
  }

  function moveBlock(index, direction) {
    setBlocks((previous) => {
      const target = index + direction;
      if (target < 0 || target >= previous.length) return previous;
      const next = [...previous];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  function addBlock(type) {
    const block =
      type === "table"
        ? { type: "table", rows: [["Coluna 1", "Coluna 2", "Coluna 3"], ["", "", ""]] }
        : type === "image"
          ? { type: "image", url: "", caption: "" }
          : { type, text: "" };
    setBlocks((previous) => [...previous, block]);
    if (type === "image") {
      setImageIndex(blocks.length);
      setPickerOpen(true);
    }
  }

  const pages = docPageGroups(blocks);

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 h-4 w-4 animate-spin" /> A abrir o documento…
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-border bg-card p-6 text-center">
        <p className="font-heading text-lg font-bold text-white">Documento indisponível</p>
        <p className="mt-2 text-sm text-muted-foreground">{error || "Não foi possível abrir."}</p>
        <Button asChild className="mt-4"><Link to="/docs">Voltar aos documentos</Link></Button>
      </div>
    );
  }

  return (
    <div className="-mx-4 -mt-5 sm:-mx-6">
      <div className="sticky top-16 z-20 border-b border-border/70 bg-background/90 px-3 py-2 backdrop-blur-xl sm:px-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="ghost" size="icon" className="h-10 w-10" aria-label="Voltar">
            <Link to="/docs"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <Input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="h-10 min-w-0 flex-1 border-transparent bg-transparent px-1 font-heading text-sm font-bold text-white focus-visible:border-border sm:text-base"
            aria-label="Título do documento"
          />
          <span className="hidden text-[0.7rem] text-muted-foreground sm:inline">{statusLabel[status]}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="h-10 gap-2 border-border bg-card/60">
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Exportar</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="border-border bg-popover">
              <DropdownMenuItem onClick={() => exportDocPdf({ ...project, title }, blocks)}>
                <FileText className="mr-2 h-4 w-4" /> PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => exportDocWord({ ...project, title }, blocks)}>
                <FileText className="mr-2 h-4 w-4" /> Word (.doc)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="px-2 py-5 sm:px-6">
        <div className="mx-auto max-w-[860px]">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {[
              { type: "heading", label: "Título", icon: Heading2 },
              { type: "paragraph", label: "Parágrafo", icon: Plus },
              { type: "list", label: "Lista", icon: List },
              { type: "table", label: "Tabela", icon: Table2 },
              { type: "image", label: "Imagem", icon: ImagePlus },
            ].map((action) => (
              <Button key={action.type} type="button" variant="outline" size="sm" className="gap-1.5" onClick={() => addBlock(action.type)}>
                <action.icon className="h-3.5 w-3.5" /> {action.label}
              </Button>
            ))}
          </div>

          {blocks.length === 0 && (
            <div className="rounded-xl bg-white px-5 py-10 text-center shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)]">
              <p className="text-sm text-slate-400">Documento vazio. Adicione um título ou um parágrafo para começar.</p>
            </div>
          )}

          <div className="space-y-5">
            {blocks.length > 0 &&
              pages.map((group, pageIndex) => (
                <DocPage key={pageIndex} project={project} title={title} page={pageIndex + 1} total={pages.length}>
                  {group.map(({ block, index }) => (
                    <DocBlock
                      key={index}
                      block={block}
                      onChange={(next) => updateBlock(index, next)}
                      onRemove={() => setBlocks((previous) => previous.filter((_, position) => position !== index))}
                      onMove={(direction) => moveBlock(index, direction)}
                      onPickImage={() => {
                        setImageIndex(index);
                        setPickerOpen(true);
                      }}
                    />
                  ))}
                </DocPage>
              ))}
          </div>
        </div>
      </div>

      <ResponsiveSheet open={pickerOpen} onOpenChange={setPickerOpen} title="Inserir imagem" description="Biblioteca, carregamento ou IA.">
        <ImagePicker
          onSelect={(url) => {
            if (imageIndex !== null) {
              setBlocks((previous) =>
                previous.map((block, position) => (position === imageIndex ? { ...block, type: "image", url } : block)),
              );
            }
            setPickerOpen(false);
          }}
        />
      </ResponsiveSheet>
    </div>
  );
}