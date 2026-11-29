import { ImagePlus, Loader2, Sparkles, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { generateImageAsset } from "@/lib/server-fns";

export default function ImagePicker({ onSelect }) {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const fileRef = useRef(null);
  const generate = useServerFn(generateImageAsset);

  async function load() {
    setLoading(true);
    try {
      const rows = await base44.entities.ImageAsset.list();
      setAssets((rows || []).sort((a, b) => new Date(b.created_date) - new Date(a.created_date)));
    } catch {
      setAssets([]);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function handleUpload(event) {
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
      onSelect(file_url);
      toast.success("Imagem carregada.");
    } catch (error) {
      toast.error(error.message || "Não foi possível carregar a imagem.");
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
      onSelect(result.asset.file_url);
      setPrompt("");
      toast.success("Imagem gerada e guardada na biblioteca.");
    } catch (error) {
      toast.error(error.message || "Não foi possível gerar a imagem.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Tabs defaultValue="biblioteca">
      <TabsList className="grid w-full grid-cols-3">
        <TabsTrigger value="biblioteca">Biblioteca</TabsTrigger>
        <TabsTrigger value="carregar">Carregar</TabsTrigger>
        <TabsTrigger value="ia">Gerar com IA</TabsTrigger>
      </TabsList>

      <TabsContent value="biblioteca" className="mt-4">
        {loading ? (
          <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" /> A carregar biblioteca…
          </div>
        ) : assets.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border text-center text-sm text-muted-foreground">
            <ImagePlus className="mb-2 h-6 w-6" />
            A sua biblioteca está vazia. Carregue ou gere uma imagem.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {assets.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => onSelect(asset.file_url)}
                className="group relative overflow-hidden rounded-lg border border-border bg-secondary"
              >
                <Image src={asset.file_url} alt={asset.name} className="aspect-[4/3] w-full" fittingType="fill" />
                <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-left text-[0.65rem] text-white">
                  {asset.name}
                </span>
              </button>
            ))}
          </div>
        )}
      </TabsContent>

      <TabsContent value="carregar" className="mt-4">
        <div className="rounded-xl border border-dashed border-border bg-secondary/40 p-6 text-center">
          <Upload className="mx-auto h-7 w-7 text-accent" />
          <p className="mt-3 text-sm text-white">Carregar do dispositivo</p>
          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG ou WEBP até 10 MB.</p>
          <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
          <Button className="mt-4" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
            Escolher ficheiro
          </Button>
        </div>
      </TabsContent>

      <TabsContent value="ia" className="mt-4">
        <div className="rounded-xl border border-border bg-secondary/40 p-4">
          <p className="text-sm text-white">Gerar uma imagem nova</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Descreva a imagem. Custa 3 créditos e fica guardada na sua biblioteca.
          </p>
          <Input
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="Ex.: escritório moderno com luz natural, tons azuis"
            className="mt-3"
            maxLength={400}
          />
          <Button className="mt-3 w-full" disabled={generating || prompt.trim().length < 4} onClick={handleGenerate}>
            {generating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
            {generating ? "A gerar imagem…" : "Gerar imagem"}
          </Button>
        </div>
      </TabsContent>
    </Tabs>
  );
}