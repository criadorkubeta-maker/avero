import { Download, FileImage, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { exportSlidesImages, exportSlidesPdf } from "@/lib/export";

export default function ExportMenu({ getNodes, title }) {
  const [busy, setBusy] = useState("");

  async function run(kind) {
    const nodes = getNodes();
    if (!nodes.length) {
      toast.error("Não há cartões para exportar.");
      return;
    }
    setBusy(kind);
    try {
      if (kind === "pdf") await exportSlidesPdf(nodes, title);
      else await exportSlidesImages(nodes, title, kind);
      toast.success("Exportação concluída.");
    } catch (error) {
      toast.error(error.message || "Não foi possível exportar.");
    } finally {
      setBusy("");
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-10 gap-2 border-border bg-card/60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          <span className="hidden sm:inline">Exportar</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52 border-border bg-popover">
        <DropdownMenuLabel>Exportar</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => run("pdf")} disabled={!!busy}>
          <FileText className="mr-2 h-4 w-4" /> PDF (todos os cartões)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => run("png")} disabled={!!busy}>
          <FileImage className="mr-2 h-4 w-4" /> PNG (um ficheiro por cartão)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => run("jpeg")} disabled={!!busy}>
          <FileImage className="mr-2 h-4 w-4" /> JPEG (um ficheiro por cartão)
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}