import { ChevronDown, FileText, Globe, Image as ImageIcon, Loader2, PenTool, Presentation, Sparkles, Wand2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { generateProject } from "@/lib/server-fns";
import { useWorkspace } from "@/lib/useWorkspace";
import { cn } from "@/lib/utils";

const TYPES = [
  { key: "apresentacao", label: "Apresentação", icon: Presentation },
  { key: "documento", label: "Documento", icon: FileText },
  { key: "web", label: "Página Web", icon: Globe },
  { key: "design", label: "Design", icon: PenTool },
  { key: "social", label: "Social", icon: ImageIcon },
];

const TONES = ["Profissional", "Formal", "Inspirador", "Direto", "Didático"];
const STYLES = ["Premium", "Minimalista", "Corporativo", "Editorial", "Vibrante"];
const LANGUAGES = ["Português", "Inglês", "Francês", "Espanhol"];

export default function CreateForm({ initialPrompt, initialType }) {
  const navigate = useNavigate();
  const workspace = useWorkspace();
  const generate = useServerFn(generateProject);

  const [type, setType] = useState(TYPES.some((item) => item.key === initialType) ? initialType : "apresentacao");
  const [prompt, setPrompt] = useState(initialPrompt || "");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState({
    theme: "",
    objective: "",
    audience: "",
    language: "Português",
    pages: 8,
    tone: "Profissional",
    style: "Premium",
    includeImages: true,
    includeCharts: true,
  });

  const plan = workspace.data?.plan;
  const pagesLimit = Math.min(100, workspace.data?.pagesLimit || 10);
  const credits = workspace.data?.creditsRemaining ?? 0;

  function patch(key, value) {
    setOptions((previous) => ({ ...previous, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (prompt.trim().length < 10) {
      setError("Descreva o que pretende com pelo menos 10 caracteres.");
      return;
    }
    setBusy(true);
    try {
      const result = await generate({
        data: {
          type,
          prompt: prompt.trim(),
          options: { ...options, pages: Math.min(options.pages, pagesLimit) },
        },
      });
      toast.success("Trabalho criado. A abrir o editor…");
      navigate({
        to: result.type === "documento" ? "/docs/$projectId" : "/projetos/$projectId",
        params: { projectId: result.projectId },
      });
    } catch (err) {
      setError(err.message || "Não foi possível gerar o trabalho. Tente novamente.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid grid-cols-5 gap-1.5">
        {TYPES.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setType(item.key)}
            className={cn(
              "flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border px-1 text-[0.68rem] font-medium",
              type === item.key ? "border-primary bg-primary/15 text-white" : "border-border bg-card/60 text-muted-foreground",
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card p-3">
        <div className="flex items-center justify-between">
          <Label htmlFor="prompt" className="text-xs uppercase tracking-wider text-muted-foreground">
            O que pretende criar?
          </Label>
          <span className="text-[0.65rem] text-muted-foreground">{prompt.length}/1000</span>
        </div>
        <Textarea
          id="prompt"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value.slice(0, 1000))}
          rows={5}
          placeholder="Ex.: Cria uma apresentação profissional sobre Inteligência Artificial, com 12 páginas, imagens, exemplos e uma conclusão."
          className="mt-2 resize-none border-0 bg-transparent px-0 text-sm focus-visible:ring-0"
        />
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[0.65rem] text-muted-foreground">
          <span className="rounded-full border border-border px-2 py-0.5">Plano {plan?.name || "Gratuito"}</span>
          <span className="rounded-full border border-border px-2 py-0.5">{credits} créditos</span>
          <span className="rounded-full border border-border px-2 py-0.5">Até {pagesLimit} páginas</span>
        </div>
      </div>

      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-xl border border-border bg-card px-4 py-3 text-sm font-medium text-white"
          >
            Opções avançadas
            <ChevronDown className={cn("h-4 w-4 transition-transform", open && "rotate-180")} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="mt-2 space-y-4 rounded-xl border border-border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="tema">Tema</Label>
              <Input id="tema" value={options.theme} onChange={(event) => patch("theme", event.target.value)} placeholder="Ex.: Transformação digital" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="objetivo">Objetivo</Label>
              <Input id="objetivo" value={options.objective} onChange={(event) => patch("objective", event.target.value)} placeholder="Ex.: Apresentar à direção" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="publico">Público-alvo</Label>
              <Input id="publico" value={options.audience} onChange={(event) => patch("audience", event.target.value)} placeholder="Ex.: Investidores" />
            </div>
            <div className="space-y-1.5">
              <Label>Idioma</Label>
              <Select value={options.language} onValueChange={(value) => patch("language", value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((language) => (
                    <SelectItem key={language} value={language}>{language}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Tom do conteúdo</Label>
              <Select value={options.tone} onValueChange={(value) => patch("tone", value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TONES.map((tone) => (
                    <SelectItem key={tone} value={tone}>{tone}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Estilo visual</Label>
              <Select value={options.style} onValueChange={(value) => patch("style", value)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STYLES.map((style) => (
                    <SelectItem key={style} value={style}>{style}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="paginas">Número de páginas</Label>
              <span className="text-sm font-semibold text-white">{Math.min(options.pages, pagesLimit)}</span>
            </div>
            <input
              id="paginas"
              type="range"
              min={3}
              max={pagesLimit}
              value={Math.min(options.pages, pagesLimit)}
              onChange={(event) => patch("pages", Number(event.target.value))}
              className="w-full accent-[#2563EB]"
            />
            <p className="text-[0.68rem] text-muted-foreground">O seu plano permite até {pagesLimit} páginas por trabalho.</p>
          </div>

          <div className="space-y-3 border-t border-border pt-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white">Incluir imagens</p>
                <p className="text-[0.68rem] text-muted-foreground">Gera imagens de capa e de apoio com IA.</p>
              </div>
              <Switch checked={options.includeImages} onCheckedChange={(value) => patch("includeImages", value)} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-white">Incluir gráficos e tabelas</p>
                <p className="text-[0.68rem] text-muted-foreground">Só com números que indicar ou fontes autorizadas.</p>
              </div>
              <Switch checked={options.includeCharts} onCheckedChange={(value) => patch("includeCharts", value)} />
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>

      {error && <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive-foreground">{error}</p>}

      <Button type="submit" disabled={busy} className="h-12 w-full gap-2 text-sm font-semibold">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
        {busy ? "A criar o trabalho completo…" : type === "documento" ? "Gerar documento" : "Gerar trabalho"}
      </Button>
      <p className="flex items-center justify-center gap-1.5 text-center text-[0.68rem] text-muted-foreground">
        <Sparkles className="h-3 w-3" /> A AVERO cria todos os cartões, não apenas a capa.
      </p>
    </form>
  );
}