import { AlertTriangle, CheckCircle2, ShieldAlert, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function QualityPanel({ issues, onFix, onFixAll, onGoTo }) {
  const errors = issues.filter((issue) => issue.level === "erro");
  const warnings = issues.filter((issue) => issue.level !== "erro");
  const fixable = issues.filter((issue) => issue.fix);

  if (issues.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle2 className="h-8 w-8 text-emerald-400" />
        <p className="mt-3 font-heading text-base font-bold text-white">Revisão concluída</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Sem textos cortados, imagens deformadas, páginas vazias ou repetições detetadas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 px-2.5 py-1 text-destructive">
          <ShieldAlert className="h-3.5 w-3.5" /> {errors.length} erros
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-400">
          <AlertTriangle className="h-3.5 w-3.5" /> {warnings.length} avisos
        </span>
        <span className="text-muted-foreground">{fixable.length} com correção automática</span>
      </div>

      {fixable.length > 0 && (
        <Button className="w-full gap-2" onClick={onFixAll}>
          <Wrench className="h-4 w-4" /> Corrigir automaticamente ({fixable.length})
        </Button>
      )}

      <ul className="space-y-2">
        {issues.map((issue, index) => (
          <li key={`${issue.slideId || "geral"}-${index}`} className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-start gap-2">
              {issue.level === "erro" ? (
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              ) : (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-white">{issue.message}</p>
                <div className="mt-1.5 flex flex-wrap gap-2 text-[0.7rem]">
                  {typeof issue.index === "number" && issue.slideId && (
                    <button type="button" className="text-accent" onClick={() => onGoTo(issue.slideId)}>
                      Cartão {issue.index + 1}
                    </button>
                  )}
                  {issue.fix && (
                    <button type="button" className="text-white/80 underline-offset-2 hover:underline" onClick={() => onFix(issue)}>
                      Corrigir
                    </button>
                  )}
                  {!issue.fix && <span className="text-muted-foreground">Correção manual necessária</span>}
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}