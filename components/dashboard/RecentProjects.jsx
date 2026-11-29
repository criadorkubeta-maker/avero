import { Link } from "@tanstack/react-router";
import { FolderPlus, Loader2, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { relativeDate, TYPE_LABELS } from "@/lib/format";

const TONES = ["from-[#1D4ED8] to-[#00D4FF]", "from-[#0F172A] to-[#2563EB]", "from-[#1E3A8A] to-[#3B82F6]", "from-[#111827] to-[#0EA5E9]"];

export default function RecentProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Project.filter({ trashed: false })
      .then((rows) =>
        setProjects(
          (rows || [])
            .sort((a, b) => new Date(b.last_opened || b.updated_date) - new Date(a.last_opened || a.updated_date))
            .slice(0, 4),
        ),
      )
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="avero-card p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-heading text-[1.05rem] font-bold text-white">Projetos recentes</h2>
        <Link to="/projetos" className="text-xs font-medium text-accent hover:underline">
          Ver todos
        </Link>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> A carregar…
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
          <FolderPlus className="h-6 w-6 text-accent" />
          <p className="mt-2 text-sm text-white">Ainda não tem projetos</p>
          <p className="mt-1 text-xs text-muted-foreground">Crie o primeiro com um pedido em linguagem natural.</p>
          <Link to="/criar" className="mt-3 text-xs font-medium text-accent hover:underline">
            Criar agora
          </Link>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {projects.map((project, index) => (
            <Link
              key={project.id}
              to={project.type === "documento" ? "/docs/$projectId" : "/projetos/$projectId"}
              params={{ projectId: project.id }}
              className="overflow-hidden rounded-xl border border-border bg-secondary/60"
            >
              <div className={`relative aspect-[16/9] bg-gradient-to-br ${TONES[index % TONES.length]}`}>
                {project.cover_image && (
                  <Image src={project.cover_image} alt="" className="absolute inset-0 h-full w-full" fittingType="fill" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-wider text-white">
                  {TYPE_LABELS[project.type] || project.type}
                </span>
                {project.is_favorite && <Star className="absolute right-3 top-3 h-4 w-4 fill-white text-white" />}
                <p className="absolute inset-x-3 bottom-3 line-clamp-2 font-heading text-sm font-bold leading-tight text-white">
                  {project.title}
                </p>
              </div>
              <div className="px-3 py-2.5">
                <p className="truncate text-[0.7rem] text-muted-foreground">
                  {project.page_count ? `${project.page_count} páginas · ` : ""}
                  {relativeDate(project.last_opened || project.updated_date)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}