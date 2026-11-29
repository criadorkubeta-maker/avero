import { useState } from 'react'
import {
  ArrowDown, ArrowRight, Bell, ChevronDown, CircleHelp, Command, FileText,
  FolderOpen, Grid2X2, Image, LayoutDashboard, LifeBuoy, MoreHorizontal,
  Plus, Search, Settings2, Sparkles, Presentation, Clock3, WandSparkles,
  PanelLeftClose, Menu, X, Play, FilePlus2, ChartNoAxesCombined, BookOpen,
} from 'lucide-react'

type Project = { title: string; kind: string; updated: string; pages: string; tone: string; initials: string }

const projects: Project[] = [
  { title: 'Estratégia de crescimento 2027', kind: 'Apresentação', updated: 'Há 24 min', pages: '18 slides', tone: 'indigo', initials: 'EG' },
  { title: 'Relatório anual de desempenho', kind: 'Documento', updated: 'Ontem', pages: '24 páginas', tone: 'sand', initials: 'RA' },
  { title: 'Plano de lançamento — Produto', kind: 'Apresentação', updated: 'Há 2 dias', pages: '12 slides', tone: 'mint', initials: 'PL' },
]

const starters = [
  { icon: Presentation, title: 'Apresentação', desc: 'Uma ideia que merece ser vista', color: 'violet' },
  { icon: FileText, title: 'Documento', desc: 'Conteúdo com estrutura editorial', color: 'blue' },
  { icon: ChartNoAxesCombined, title: 'Relatório', desc: 'Dados transformados em clareza', color: 'green' },
  { icon: Image, title: 'Conteúdo visual', desc: 'Peças para comunicar melhor', color: 'amber' },
]

export default function HomePage() {
  const [active, setActive] = useState('Início')
  const [menuOpen, setMenuOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [prompt, setPrompt] = useState('')
  const [notice, setNotice] = useState('')
  const filtered = projects.filter(p => p.title.toLowerCase().includes(query.toLowerCase()))

  function beginCreation(kind: string) {
    setNotice(kind === 'Apresentação' ? 'A criação de apresentações está seleccionada.' : kind === 'Documento' ? 'A criação de documentos está seleccionada.' : kind + ' está seleccionado.')
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark">a<span>.</span></div>
          <span className="brand-name">avero</span>
          <button className="icon-button sidebar-close" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><X size={18}/></button>
          <button className="icon-button sidebar-collapse" aria-label="Recolher menu"><PanelLeftClose size={17}/></button>
        </div>
        <button className="workspace-switch">
          <span className="workspace-avatar">K</span>
          <span className="workspace-copy"><strong>O meu espaço</strong><small>Plano gratuito</small></span>
          <ChevronDown size={15}/>
        </button>
        <button className="create-button" onClick={() => beginCreation('Nova criação')}><Plus size={17}/> Nova criação <span>⌘ K</span></button>
        <div className="nav-label">ESPAÇO DE TRABALHO</div>
        <nav className="main-nav">
          {[
            { label: 'Início', icon: LayoutDashboard },
            { label: 'Os meus projectos', icon: FolderOpen },
            { label: 'Modelos', icon: Grid2X2 },
            { label: 'Biblioteca', icon: Image },
          ].map(item => <button key={item.label} className={`nav-item ${active === item.label ? 'active' : ''}`} onClick={() => setActive(item.label)}><item.icon size={17}/>{item.label}</button>)}
        </nav>
        <div className="nav-label nav-label-spaced">GERIR</div>
        <nav className="main-nav">
          <button className="nav-item" onClick={() => setNotice('As definições do espaço estarão disponíveis nesta área.')}><Settings2 size={17}/> Definições</button>
          <button className="nav-item" onClick={() => setNotice('A central de ajuda estará disponível nesta área.')}><LifeBuoy size={17}/> Ajuda e suporte</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="upgrade-card"><div className="upgrade-icon"><Sparkles size={16}/></div><strong>Mais espaço para criar.</strong><p>Descobre tudo o que o Avero pode fazer por ti.</p><button onClick={() => setNotice('Os planos Avero estarão disponíveis em breve.')}>Conhecer planos <ArrowRight size={14}/></button></div>
          <button className="profile-row"><span className="profile-avatar">KC</span><span><strong>O meu perfil</strong><small>Gerir conta</small></span><MoreHorizontal size={17}/></button>
        </div>
      </aside>

      {menuOpen && <button className="mobile-scrim" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"/>}
      <section className="main-area">
        <header className="topbar">
          <button className="icon-button mobile-menu" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Menu size={19}/></button>
          <div className="breadcrumb"><span>Espaço de trabalho</span><span className="crumb-slash">/</span><strong>{active}</strong></div>
          <div className="top-actions">
            <button className="search-trigger" onClick={() => document.getElementById('project-search')?.focus()}><Search size={16}/><span>Pesquisar</span><kbd>⌘ K</kbd></button>
            <button className="icon-button notification-button" aria-label="Notificações" onClick={() => setNotice('Não tens notificações novas.')}><Bell size={18}/><i/></button>
            <span className="top-avatar">KC</span>
          </div>
        </header>

        <div className="content-wrap">
          <section className="welcome-row">
            <div><div className="eyebrow"><span className="eyebrow-dot"/> O TEU ESPAÇO CRIATIVO</div><h1>Bom dia. Vamos criar<br/><em>algo extraordinário?</em></h1><p>Transforma as tuas ideias em trabalho pronto a apresentar.</p></div>
            <div className="date-chip"><Clock3 size={14}/> O teu espaço, ao teu ritmo</div>
          </section>

          <section className="creation-panel">
            <div className="creation-heading"><div><span className="sparkle-badge"><WandSparkles size={16}/></span><strong>O que vamos criar hoje?</strong></div><span className="subtle-label">COMEÇA COM UMA IDEIA</span></div>
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Descreve o que precisas. Por exemplo: uma apresentação sobre energias renováveis em Angola..." rows={3}/>
            <div className="creation-footer"><span><Sparkles size={14}/> O Avero ajuda a dar forma às tuas ideias.</span><button className="primary-action" disabled={!prompt.trim()} onClick={() => setNotice('A tua ideia ficou preparada. A ligação ao motor de geração será activada na próxima fase.')}>Começar a criar <ArrowRight size={16}/></button></div>
          </section>

          <section className="starter-section">
            <div className="section-heading"><div><h2>Começa por aqui</h2><p>Escolhe o formato ideal para a tua ideia.</p></div><button className="text-action" onClick={() => setNotice('Todos os formatos serão apresentados aqui.')}>Ver todos <ArrowRight size={15}/></button></div>
            <div className="starter-grid">
              {starters.map((item, i) => <button className="starter-card" key={item.title} onClick={() => beginCreation(item.title)}><span className={`starter-icon ${item.color}`}><item.icon size={19}/></span><span className="starter-text"><strong>{item.title}</strong><small>{item.desc}</small></span><ArrowRight className="starter-arrow" size={16}/></button>)}
            </div>
          </section>

          <section className="projects-section">
            <div className="section-heading"><div><h2>Trabalho recente</h2><p>Continua exactamente de onde ficaste.</p></div><div className="project-tools"><label className="project-search"><Search size={15}/><input id="project-search" value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar projectos"/></label><button className="filter-button" onClick={() => setNotice('A ordenação de projectos estará disponível em breve.')}>Recentes <ChevronDown size={14}/></button></div></div>
            <div className="project-list">
              {filtered.map(project => <button className="project-row" key={project.title} onClick={() => setNotice('O editor de ' + project.kind.toLowerCase() + ' será aberto quando a próxima fase estiver pronta.')}><span className={`project-thumb ${project.tone}`}>{project.initials}<i/></span><span className="project-info"><strong>{project.title}</strong><small>{project.kind} <span>·</span> {project.pages}</small></span><span className="project-updated">{project.updated}</span><MoreHorizontal size={18} className="project-more"/></button>)}
              {filtered.length === 0 && <div className="empty-state"><FolderOpen size={22}/><strong>Não encontrámos projectos.</strong><span>Tenta pesquisar por outro nome.</span></div>}
            </div>
            <button className="all-projects" onClick={() => setActive('Os meus projectos')}>Ver todos os projectos <ArrowRight size={15}/></button>
          </section>
          <footer className="page-footer"><span>AVERO <b>·</b> Criação com intenção.</span><span><BookOpen size={13}/> Feito para boas ideias.</span></footer>
        </div>
      </section>
      {notice && <div className="toast" role="status"><span>{notice}</span><button onClick={() => setNotice('')} aria-label="Fechar aviso"><X size={15}/></button></div>}
    </main>
  )
}