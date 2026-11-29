import { Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Bell,
  CreditCard as CardIcon,
  FolderKanban as FolderIcon,
  Home as HomeIcon,
  Menu,
  Plus,
  Search,
  Shield,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { useState } from "react";
import AveroLogo from "@/components/brand/AveroLogo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/AuthContext";
import { useWorkspace } from "@/lib/useWorkspace";
import { accountNav, modulesNav, workspaceNav } from "./nav-items";

const dockNav = [
  { label: "Início", to: "/", icon: "home" },
  { label: "Projetos", to: "/projetos", icon: "folder" },
  { label: "Criar", to: "/criar", icon: "plus" },
  { label: "Planos", to: "/planos", icon: "card" },
  { label: "Perfil", to: "/perfil", icon: "user" },
];

function NavItem({ item, onNavigate }) {
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      activeOptions={{ exact: item.to === "/" }}
      className="group flex min-h-[40px] items-center gap-3 rounded-lg px-3 text-sm text-sidebar-foreground transition-colors hover:bg-white/5 hover:text-white"
      activeProps={{ className: "bg-primary/12 text-white shadow-[inset_0_0_0_1px_rgba(37,99,235,0.35)]" }}
    >
      <item.icon className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-accent" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function Sidebar({ onNavigate }) {
  const { user } = useAuth();
  const { data: workspace } = useWorkspace();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[240px] flex-col border-r border-sidebar-border bg-sidebar-background/95 lg:flex">
      <div className="flex h-16 items-center px-5">
        <Link to="/" aria-label="AVERO — Início">
          <AveroLogo />
        </Link>
      </div>
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-4 pt-2">
        <div className="space-y-1">
          {workspaceNav.map((item) => (
            <NavItem key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
            Módulos
          </p>
          {modulesNav.map((item) => (
            <NavItem key={item.label} item={item} onNavigate={onNavigate} />
          ))}
        </div>
        <div className="space-y-1">
          <p className="px-3 pb-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
            Conta
          </p>
          {accountNav.map((item) => (
            <NavItem key={item.label} item={item} onNavigate={onNavigate} />
          ))}
          {user?.role === "admin" && (
            <NavItem item={{ label: "Administração", to: "/admin", icon: Shield }} onNavigate={onNavigate} />
          )}
        </div>
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <div className="rounded-xl border border-border bg-card/70 p-3">
          <div className="flex items-center justify-between text-[0.7rem] uppercase tracking-wider text-muted-foreground">
            <span>Créditos</span>
            <Sparkles className="h-3.5 w-3.5 text-accent" />
          </div>
          <p className="mt-1 font-heading text-xl font-bold text-white">{workspace?.creditsRemaining ?? 0}</p>
          <p className="text-[0.65rem] text-muted-foreground">Plano {workspace?.plan?.name || "Gratuito"}</p>
          <Link to="/planos" className="mt-2 inline-flex text-xs font-medium text-accent hover:underline">
            Ver planos e créditos
          </Link>
        </div>
      </div>
    </aside>
  );
}

function TopBar({ onOpenMenu }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: workspace } = useWorkspace();
  const [query, setQuery] = useState("");
  const initials = (user?.full_name || user?.email || "AV").slice(0, 2).toUpperCase();

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenMenu}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="lg:hidden">
          <Link to="/" aria-label="AVERO — Início">
            <AveroLogo markClassName="h-7 w-7" />
          </Link>
        </div>
        <form
          className="relative hidden min-w-0 flex-1 max-w-md lg:block"
          onSubmit={(e) => {
            e.preventDefault();
            navigate({ to: "/projetos", search: { q: query || undefined } });
          }}
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pesquisar projetos…"
            className="h-10 border-border/80 bg-card/60 pl-9 text-sm"
            aria-label="Pesquisar projetos"
          />
        </form>
        <div className="ml-auto flex items-center gap-2">
          <Link
            to="/planos"
            className="flex h-10 items-center gap-2 rounded-full border border-border bg-card/60 px-3 text-xs text-muted-foreground"
          >
            <span className="hidden sm:inline">{workspace?.creditsRemaining ?? 0} créditos</span>
            <span className="h-1 w-1 rounded-full bg-accent sm:hidden" />
          </Link>
          <Link
            to="/notificacoes"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/60 text-muted-foreground"
            aria-label="Notificações"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent" />
          </Link>
          <Link
            to="/perfil"
            className="flex h-10 w-10 items-center justify-center rounded-full avero-gradient font-heading text-xs font-bold text-white"
            aria-label="Perfil"
          >
            {initials}
          </Link>
          <Button asChild className="hidden h-10 gap-2 sm:inline-flex">
            <Link to="/criar">
              <Plus className="h-4 w-4" />
              Novo Projeto
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function MobileDock() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 avero-glass pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="flex h-16 items-center justify-around px-2">
        {dockNav.map((item) => {
          const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
          const Icon = item.icon === "home" ? HomeIcon : item.icon === "folder" ? FolderIcon : item.icon === "plus" ? Plus : item.icon === "card" ? CardIcon : UserIcon;
          if (item.icon === "plus") {
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-label="Criar novo projeto"
                className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full avero-gradient shadow-[0_10px_30px_-8px_rgba(37,99,235,0.9)]"
              >
                <Plus className="h-6 w-6 text-white" />
              </Link>
            );
          }
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-1 rounded-lg text-[0.68rem] font-medium text-muted-foreground",
                active && "text-white",
              )}
            >
              <Icon className={cn("h-5 w-5", active && "text-accent")} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function MobileDrawer({ open, onClose }) {
  return (
    <div className={cn("fixed inset-0 z-50 lg:hidden", open ? "pointer-events-auto" : "pointer-events-none")}>
      <div
        className={cn("absolute inset-0 bg-black/70 transition-opacity", open ? "opacity-100" : "opacity-0")}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={cn(
          "absolute inset-y-0 left-0 w-[82%] max-w-[300px] overflow-y-auto border-r border-border bg-sidebar-background p-4 transition-transform duration-200",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="mb-6 flex items-center justify-between">
          <AveroLogo />
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-border text-muted-foreground"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-1">
          {workspaceNav.map((item) => (
            <NavItem key={item.to} item={item} onNavigate={onClose} />
          ))}
        </div>
        <p className="mt-5 px-3 pb-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
          Módulos
        </p>
        <div className="space-y-1">
          {modulesNav.map((item) => (
            <NavItem key={item.label} item={item} onNavigate={onClose} />
          ))}
        </div>
        <p className="mt-5 px-3 pb-1 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">
          Conta
        </p>
        <div className="space-y-1">
          {accountNav.map((item) => (
            <NavItem key={item.label} item={item} onNavigate={onClose} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AppShell() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="min-h-screen">
      <Sidebar onNavigate={() => {}} />
      <MobileDrawer open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="lg:pl-[240px]">
        <TopBar onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1400px] px-4 pb-28 pt-5 sm:px-6 lg:pb-10">
          <Outlet />
        </main>
      </div>
      <MobileDock />
    </div>
  );
}

// end