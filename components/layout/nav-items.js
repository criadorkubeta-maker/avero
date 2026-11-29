import {
  CreditCard,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Home,
  Images,
  LayoutTemplate,
  PenTool,
  Presentation,
  Sparkles,
  Store,
  Trash2,
  User,
  Users,
} from "lucide-react";

export const workspaceNav = [
  { label: "Início", to: "/", icon: Home },
  { label: "Criar com IA", to: "/criar", icon: Sparkles },
  { label: "Projetos", to: "/projetos", icon: FolderKanban },
];

export const modulesNav = [
  { label: "AVERO Studio", to: "/estudio", icon: Presentation },
  { label: "AVERO Docs", to: "/docs", icon: FileText },
  { label: "AVERO Web", to: "/web", icon: Globe },
  { label: "AVERO Design", to: "/design", icon: PenTool },
  { label: "AVERO Teams", to: "/equipa", icon: Users },
  { label: "AVERO Market", to: "/market", icon: Store },
  { label: "AVERO Academy", to: "/academy", icon: GraduationCap },
];

export const accountNav = [
  { label: "Biblioteca de imagens", to: "/imagens", icon: Images },
  { label: "Planos", to: "/planos", icon: CreditCard },
  { label: "Modelos", to: "/market", icon: LayoutTemplate },
  { label: "Lixeira", to: "/lixeira", icon: Trash2 },
  { label: "Perfil", to: "/perfil", icon: User },
];