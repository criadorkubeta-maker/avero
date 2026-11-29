import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Loader2, Sparkles, Star, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useWorkspace } from "@/lib/useWorkspace";
import { TYPE_LABELS } from "@/lib/format";

export default function SidePanels() {
  const { data: workspace } = useWorkspace();
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Project.filter({ is_favorite: true, trashed: false })
      .then((rows) => setFavorites((rows || []).slice(0, 4)))
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  }, []);

  const credits = workspace?.plan?.credits || 100;
  const remaining = workspace?.creditsRemaining ?? 0;
  const percent = credits ? Math.min(100, (remaining / credits) * 100) : 0;

  return (
    <div className="space-y-3">
      <section className="avero-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-[0.95rem] font-bold text-white">Os meus créditos</h2>
          <Sparkles className="h-4 w-4 text-accent" />
        </div>
        <p className="mt-2 font-heading text-3xl font-extrabold text-white">
          {remaining} <span className="text-sm font-medium text-muted-foreground">créditos</span>
        </p>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full avero-gradient" style={{ width: `${percent}%` }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>Plano {workspace?.plan?.name || "Gratuito"}</span>
          <Link to="/planos" className="font-medium text-accent hover:underline">
            Melhorar plano
          </Link>
        </div>
      </section>

      <section className="avero-card p-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-[0.95rem] font-bold text-white">Favoritos</h2>
          <Star className="h-4 w-4 text-accent" />
        </div>
        {loading ? (
          <div className="flex h-20 items-center justify-center text-xs text-muted-foreground">
            <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> A carregar…
          </div>
        ) : favorites.length === 0 ? (
          <p className="mt-3 text-xs text-muted-foreground">
            Marque um projeto com estrela para o encontrar aqui rapidamente.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {favorites.map((project) => (
              <li key={project.id}>
                <Link
                  to={project.type === "documento" ? "/docs/$projectId" : "/projetos/$projectId"}
                  params={{ projectId: project.id }}
                  className="flex items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-2 text-sm text-white/90 transition-colors hover:border-border hover:bg-secondary/60"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-[0.8rem] font-medium">{project.title}</span>
                    <span className="block text-[0.65rem] uppercase tracking-wider text-muted-foreground">
                      {TYPE_LABELS[project.type] || project.type}
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {workspace?.plan?.slug === "gratuito" && (
        <section className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/20 via-primary/5 to-transparent p-4">
          <div className="flex items-center gap-2 text-accent">
            <Zap className="h-4 w-4" />
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em]">Plano Pro</p>
          </div>
          <p className="mt-2 text-sm text-white">Até 100 páginas por trabalho, imagens com IA e exportação completa.</p>
          <Link
            to="/planos"
            className="mt-3 inline-flex h-9 items-center rounded-lg avero-gradient px-3 text-xs font-semibold text-white"
          >
            Ver planos
          </Link>
        </section>
      )}
    </div>
  );
}