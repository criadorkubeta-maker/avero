import { Link } from "@tanstack/react-router";
import { ArrowRight, FileText, Globe, PenTool, Plus, Presentation, Share2, Sparkles, Wand2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const pills = [
  { label: "Tipo", value: "Apresentação" },
  { label: "Tom", value: "Profissional" },
  { label: "Estilo", value: "Premium" },
  { label: "Páginas", value: "12" },
  { label: "Idioma", value: "Português" },
];

export default function PromptHero() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState("");

  function submit(e) {
    e.preventDefault();
    navigate({ to: "/criar", search: { prompt: prompt || undefined } });
  }

  return (
    <section className="relative overflow-hidden rounded-xl border border-border bg-gradient-to-br from-[#121A2B] via-[#121720] to-[#0B1017] p-5 sm:p-7">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/25 blur-3xl"
      />
      <div className="relative">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          Criação por prompt
        </span>
        <h1 className="mt-4 max-w-2xl text-balance font-heading text-[clamp(1.6rem,3.4vw,2.5rem)] font-extrabold leading-[1.1] text-white">
          Crie apresentações incríveis com o <span className="avero-gradient-text">AVERO</span>
        </h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Descreva o que precisa. A AVERO interpreta o pedido e constrói o trabalho completo, do primeiro ao último
          cartão.
        </p>

        <form onSubmit={submit} className="mt-5">
          <div className="rounded-xl border border-border bg-background/70 p-3 focus-within:border-primary/70">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="Ex.: Cria uma apresentação profissional sobre Inteligência Artificial, com 12 páginas, imagens, exemplos e uma conclusão."
              className="min-h-[84px] resize-none border-0 bg-transparent p-1 text-sm focus-visible:ring-0"
              aria-label="Descreva o que pretende criar"
            />
            <div className="flex flex-col gap-3 border-t border-border/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {pills.map((pill) => (
                  <span
                    key={pill.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/70 px-2.5 py-1 text-[0.7rem] text-muted-foreground"
                  >
                    <span className="text-muted-foreground/70">{pill.label}:</span>
                    <span className="font-medium text-white/90">{pill.value}</span>
                  </span>
                ))}
                <Link
                  to="/criar"
                  className="inline-flex items-center rounded-full border border-primary/40 px-2.5 py-1 text-[0.7rem] font-medium text-accent"
                >
                  Ajustar
                </Link>
              </div>
              <Button type="submit" className="h-11 gap-2 px-5 sm:w-auto">
                <Wand2 className="h-4 w-4" />
                Gerar
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

export function ShortcutGrid() {
  const shortcuts = [
    { label: "Apresentação", icon: Presentation, to: "/criar", search: { tipo: "apresentacao" } },
    { label: "Documento", icon: FileText, to: "/criar", search: { tipo: "documento" } },
    { label: "Página Web", icon: Globe, to: "/criar", search: { tipo: "web" } },
    { label: "Social Media", icon: Share2, to: "/criar", search: { tipo: "social" } },
    { label: "Design", icon: PenTool, to: "/criar", search: { tipo: "design" } },
    { label: "Mais opções", icon: Plus, to: "/criar", search: {} },
  ];
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {shortcuts.map((item) => (
        <Link
          key={item.label}
          to={item.to}
          search={item.search}
          className={cn(
            "group flex min-h-[86px] flex-col items-start justify-between rounded-xl border border-border bg-card/70 p-3 transition-colors hover:border-primary/60 hover:bg-card",
          )}
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg avero-gradient text-white">
            <item.icon className="h-4 w-4" />
          </span>
          <span className="text-[0.75rem] font-medium leading-tight text-white/90">{item.label}</span>
        </Link>
      ))}
    </div>
  );
}