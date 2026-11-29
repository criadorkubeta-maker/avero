import { FolderOpen, Loader2, Plus, Search, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import ProjectCard from "@/components/projects/ProjectCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { TYPE_LABELS } from "@/lib/format";

const TYPE_FILTERS = ["todos", "apresentacao", "documento", "web", "design", "social"];

export default function ProjectLibrary({ fixedType, title, description, initialQuery }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(initialQuery || "");
  const [type, setType] = useState(fixedType || "todos");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    base44.entities.Project.filter({ trashed: false })
      .then((rows) => {
        if (cancelled) return;
        setProjects(rows || []);
      })
      .catch(() => !cancelled && setProjects([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const filtered = useMemo(() => {
    return projects
      .filter((project) => (fixedType ? project.type === fixedType : type === "todos" || project.type === type))
      .filter((project) => (onlyFavorites ? project.is_favorite : true))
      .filter((project) => project.title.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => new Date(b.last_opened || b.updated_date) - new Date(a.last_opened || a.updated_date));
  }, [projects, fixedType, type, onlyFavorites, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Biblioteca</p>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-white">{title || "Os meus projetos"}</h1>
          {description && <p className="mt-1 max-w-xl text-sm text-muted-foreground">{description}</p>}
        </div>
        <Button asChild className="h-11 gap-2">
          <Link to="/criar">
            <Plus className="h-4 w-4" /> Novo projeto
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Pesquisar por título…"
            className="h-11 pl-9"
            aria-label="Pesquisar projetos"
          />
        </div>
        <Button
          type="button"
          variant={onlyFavorites ? "default" : "outline"}
          className="h-11 gap-2"
          onClick={() => setOnlyFavorites((value) => !value)}
        >
          <Star className={cn("h-4 w-4", onlyFavorites && "fill-current")} /> Favoritos
        </Button>
      </div>

      {!fixedType && (
        <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {TYPE_FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setType(value)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium",
                type === value ? "border-primary bg-primary/15 text-white" : "border-border text-muted-foreground",
              )}
            >
              {value === "todos" ? "Todos" : TYPE_LABELS[value]}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="flex h-60 items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> A carregar projetos…
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/40 px-6 py-16 text-center">
          <FolderOpen className="h-8 w-8 text-accent" />
          <p className="mt-3 font-heading text-lg font-bold text-white">Ainda não há projetos aqui</p>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Descreva o que precisa e a AVERO cria o trabalho completo. Os projetos guardados aparecem nesta biblioteca.
          </p>
          <Button asChild className="mt-4 gap-2">
            <Link to="/criar">
              <Plus className="h-4 w-4" /> Criar com IA
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard key={project.id} project={project} onChanged={() => setReloadKey((value) => value + 1)} />
          ))}
        </div>
      )}
    </div>
  );
}