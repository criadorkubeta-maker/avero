import { Link } from "@tanstack/react-router";
import { BarChart3, CreditCard, FileStack, History, Settings, Users } from "lucide-react";

const items = [
  { label: "Dashboard", to: "/admin", icon: BarChart3, exact: true },
  { label: "Utilizadores", to: "/admin/utilizadores", icon: Users },
  { label: "Planos", to: "/admin/planos", icon: CreditCard },
  { label: "Pagamentos", to: "/admin/pagamentos", icon: CreditCard },
  { label: "Conteúdos", to: "/admin/conteudos", icon: FileStack },
  { label: "Suporte", to: "/admin/suporte", icon: Users },
  { label: "Atividade", to: "/admin/atividades", icon: History },
  { label: "Configurações", to: "/admin/configuracoes", icon: Settings },
];

export default function AdminNav() {
  return (
    <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto pb-1">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: item.exact }}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-[0.72rem] text-muted-foreground"
          activeProps={{ className: "border-primary/60 bg-primary/10 text-white" }}
        >
          <item.icon className="h-3.5 w-3.5" />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function StatCard({ label, value, hint }) {
  return (
    <div className="avero-card p-4">
      <p className="text-[0.66rem] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 font-heading text-xl font-extrabold text-white">{value}</p>
      {hint && <p className="mt-0.5 text-[0.68rem] text-muted-foreground">{hint}</p>}
    </div>
  );
}