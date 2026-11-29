import { Copy, MoreHorizontal, Pencil, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Image } from "@/components/ui/image";
import { duplicateProject, moveToTrash, renameProject, toggleFavorite } from "@/lib/project-actions";
import { relativeDate, TYPE_LABELS } from "@/lib/format";

const TONES = ["from-[#1D4ED8] to-[#00D4FF]", "from-[#0F172A] to-[#2563EB]", "from-[#1E3A8A] to-[#3B82F6]", "from-[#111827] to-[#0EA5E9]"];

export default function ProjectCard({ project, onChanged }) {
  const navigate = useNavigate();
  const [renameOpen, setRenameOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [busy, setBusy] = useState(false);
  const tone = TONES[project.title.length % TONES.length];
  const href = project.type === "documento" ? "/docs/$projectId" : "/projetos/$projectId";

  async function open() {
    navigate({ to: href, params: { projectId: project.id } });
  }

  async function handleRename() {
    if (!title.trim()) return;
    setBusy(true);
    try {
      await renameProject(project, title);
      toast.success("Projeto renomeado.");
      setRenameOpen(false);
      onChanged?.();
    } catch {
      toast.error("Não foi possível renomear.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDuplicate() {
    setBusy(true);
    try {
      const copy = await duplicateProject(project);
      toast.success("Cópia criada.");
      onChanged?.();
      navigate({ to: copy.type === "documento" ? "/docs/$projectId" : "/projetos/$projectId", params: { projectId: copy.id } });
    } catch {
      toast.error("Não foi possível duplicar.");
    } finally {
      setBusy(false);
    }
  }

  async function handleFavorite() {
    try {
      await toggleFavorite(project);
      onChanged?.();
    } catch {
      toast.error("Não foi possível atualizar os favoritos.");
    }
  }

  async function handleTrash() {
    try {
      await moveToTrash(project);
      toast.success("Projeto movido para a lixeira.");
      setDeleteOpen(false);
      onChanged?.();
    } catch {
      toast.error("Não foi possível remover o projeto.");
    }
  }

  return (
    <article className="group overflow-hidden rounded-xl border border-border bg-card">
      <button type="button" onClick={open} className="block w-full text-left" aria-label={`Abrir ${project.title}`}>
        <div className={`relative aspect-[16/9] bg-gradient-to-br ${tone}`}>
          {project.cover_image ? (
            <Image src={project.cover_image} alt="" className="absolute inset-0 h-full w-full" fittingType="fill" />
          ) : (
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_75%_15%,rgba(255,255,255,0.25),transparent_55%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
          <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-wider text-white">
            {TYPE_LABELS[project.type] || project.type}
          </span>
          <p className="absolute inset-x-3 bottom-3 line-clamp-2 font-heading text-sm font-bold leading-tight text-white">
            {project.title}
          </p>
        </div>
      </button>
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <p className="truncate text-[0.7rem] text-muted-foreground">
          {project.page_count ? `${project.page_count} páginas · ` : ""}
          {relativeDate(project.last_opened || project.updated_date)}
        </p>
        <div className="flex items-center gap-0.5">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleFavorite} aria-label="Favoritar">
            <Star className={project.is_favorite ? "h-4 w-4 fill-accent text-accent" : "h-4 w-4"} />
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Mais ações">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 border-border bg-popover">
              <DropdownMenuItem onClick={open}>Abrir</DropdownMenuItem>
              <DropdownMenuItem onClick={handleDuplicate} disabled={busy}>
                <Copy className="mr-2 h-4 w-4" /> Duplicar
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => { setTitle(project.title); setRenameOpen(true); }}>
                <Pencil className="mr-2 h-4 w-4" /> Renomear
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleFavorite}>
                <Star className="mr-2 h-4 w-4" /> {project.is_favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" /> Remover
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="border-border bg-card sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold text-white">Renomear projeto</DialogTitle>
          </DialogHeader>
          <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={140} autoFocus />
          <DialogFooter>
            <Button variant="outline" onClick={() => setRenameOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleRename} disabled={busy || !title.trim()}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="border-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-heading text-white">Remover este projeto?</AlertDialogTitle>
            <AlertDialogDescription>
              O projeto vai para a lixeira e pode ser recuperado mais tarde. Nada é eliminado definitivamente agora.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleTrash}>Mover para a lixeira</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </article>
  );
}