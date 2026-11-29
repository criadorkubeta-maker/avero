import { Loader2, Search, Sparkles, Trash2, Upload } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { generateImageAsset } from "@/lib/server-fns";

export default function ImageLibrary() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("todas");
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const fileRef = useRef(null);
  const generate = useServerFn(generateImageAsset);

  useEffect(() => {
    let cancelled = false;
    base44.entities.ImageAsset.list()
      .then((rows) => !cancelled && setAssets((rows || []).sort((a, b) => new Date(b.created_date) - new Date(a.created_date))))
      .catch(() => !cancelled && setAssets([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  const folders = useMemo(() => ["todas", ...Array.from(new Set(assets.map((asset) => asset.folder || "Sem pasta")))], [assets]);

  const filtered = assets
    .filter((asset) => (folder === "todas" ? true : (asset.folder || "Sem pasta") === folder))
    .filter((asset) => asset.name?.toLowerCase().includes(query.trim().toLowerCase()));

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      const asset = await base44.entities.ImageAsset.create({
        name: file.name.replace(/\.[^.]+$/, "").slice(0, 80),
        file_url,
        folder: "Carregadas",
        source: "carregada",
        tags: "",
      });
      setAssets((previous) => [asset, ...previous]);
      toast.success("Imagem carregada.");
    } catch (error) {
      toast.error(error.message || "Não foi possível carregar.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleGenerate() {
    if (prompt.trim().length < 4) return;
    setGenerating(true);
    try {
      const result = await generate({ data: { prompt: prompt.trim() } });
      setAssets((previous) => [result.asset, ...previous]);
      setPrompt("");
      setGenerateOpen(false);
      toast.success("Imagem gerada.");
    } catch (error) {
      toast.error(error.message || "Não foi possível gerar.");
    } finally {
      setGenerating(false);
    }
  }

  async function remove(asset) {
    try {
      await base44.entities.ImageAsset.delete(asset.id);
      setAssets((previous) => previous.filter((item) => item.id !== asset.id));
      toast.success("Imagem removida.");
    } catch {
      toast.error("Não foi possível remover.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Biblioteca</p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-white">Imagens</h1>
          <p className="mt-1 text-sm text-muted-foreground">Carregue, gere e reutilize imagens em apresentações e documentos.</p>
        </div>
        <div className="flex gap-2">
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={upload} />
          <Button variant="outline" className="h-11 gap-2" onClick={() => fileRef.current?.click()} disabled={uploading}>
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Carregar
          </Button>
          <Button className="h-11 gap-2" onClick={() => setGenerateOpen(true)}>
            <Sparkles className="h-4 w-4" /> Gerar com IA
          </Button>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Pesquisar imagens…" className="h-11 pl-9" />
      </div>

      <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {folders.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFolder(item)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium ${
              folder === item ? "border-primary bg-primary/15 text-white" : "border-border text-muted-foreground"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> A carregar biblioteca…
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
          <p className="font-heading text-base font-bold text-white">Sem imagens</p>
          <p className="mt-1 text-sm text-muted-foreground">Carregue uma imagem ou gere uma nova com IA.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((asset) => (
            <div key={asset.id} className="group relative overflow-hidden rounded-xl border border-border bg-card">
              <Image src={asset.file_url} alt={asset.name} className="aspect-[4/3] w-full" fittingType="fill" />
              <div className="flex items-center justify-between gap-1 px-2 py-1.5">
                <p className="truncate text-[0.7rem] text-muted-foreground">{asset.name}</p>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => remove(asset)} aria-label="Remover imagem">
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
        <DialogContent className="border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-white">Gerar imagem com IA</DialogTitle>
            <DialogDescription>Cada imagem gerada custa 3 créditos e fica guardada na sua biblioteca.</DialogDescription>
          </DialogHeader>
          <Input value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Descreva a imagem…" maxLength={400} />
          <DialogFooter>
            <Button variant="outline" onClick={() => setGenerateOpen(false)}>Cancelar</Button>
            <Button onClick={handleGenerate} disabled={generating || prompt.trim().length < 4}>
              {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} Gerar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}