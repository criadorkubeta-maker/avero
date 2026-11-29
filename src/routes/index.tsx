import { useEffect, useMemo, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowRight, Bell, BookOpen, BriefcaseBusiness, ChartColumn,
  Check, ChevronDown, CircleHelp, Clock3, CreditCard, FileImage, FileText, Folder,
  Globe2, Grid2X2, HelpCircle, History, Home, Image, Layers3, LayoutDashboard, Menu,
  MessageSquare, MoreHorizontal, Palette, Play, Plus, Presentation, Search, Settings,
  Share2, Sparkles, Users, WandSparkles, X, Zap
} from 'lucide-react'

const nav = [
  ['Início', Home], ['Os Meus Projectos', Folder], ['Modelos', Grid2X2],
  ['Biblioteca de Recursos', Image], ['IA Criativa', WandSparkles],
  ['Documentos', FileText], ['Apresentações', Presentation], ['Websites', Globe2],
  ['Conteúdos Sociais', Share2], ['Gráficos e Dados', ChartColumn],
  ['Identidade Visual', Palette], ['Histórico', History], ['Equipa e Partilha', Users],
  ['Definições', Settings], ['Plano e Créditos', CreditCard], ['Ajuda e Suporte', CircleHelp],
] as const

const starterProjects = [
  { name: 'Apresentação Empresarial', type: 'Apresentação', date: 'Hoje, 14:32', style: 'cover-blue', detail: '12 slides' },
  { name: 'Relatório Anual 2026', type: 'Documento', date: 'Ontem, 16:20', style: 'cover-report', detail: '24 páginas' },
  { name: 'Website Corporativo', type: 'Website', date: 'Qua, 12:10', style: 'cover-web', detail: '8 secções' },
  { name: 'Campanha Digital', type: 'Conteúdo social', date: 'Seg, 09:45', style: 'cover-social', detail: '6 peças' },
]

const quick = [
  { name: 'Apresentação', description: 'Cria slides profissionais', icon: Presentation, tone: 'blue' },
  { name: 'Documento', description: 'Relatórios e trabalhos', icon: FileText, tone: 'pale' },
  { name: 'Website', description: 'Páginas incríveis', icon: Globe2, tone: 'pale' },
  { name: 'Conteúdo Social', description: 'Posts e carrosséis', icon: Share2, tone: 'pale' },
  { name: 'Design Gráfico', description: 'Imagens e flyers', icon: FileImage, tone: 'pale' },
]

function App() {
  const [active, setActive] = useState('Início')
  const [projects, setProjects] = useState(() => {
    if (typeof window === 'undefined') return starterProjects
    try { const saved = window.localStorage.getItem('avero.projects.v1'); return saved ? JSON.parse(saved) : starterProjects } catch { return starterProjects }
  })
  const [search, setSearch] = useState('')
  const [prompt, setPrompt] = useState('')
  const [toast, setToast] = useState('')
  const [mobileNav, setMobileNav] = useState(false)
  const filtered = useMemo(() => projects.filter((p: any) => p.name.toLowerCase().includes(search.toLowerCase())), [projects, search])
  useEffect(() => { try { window.localStorage.setItem('avero.projects.v1', JSON.stringify(projects)) } catch { setToast('Não foi possível guardar os projectos neste dispositivo.') } }, [projects])

  const notify = (message: string) => setToast(message)
  const create = () => {
    const description = prompt.trim()
    if (!description) { notify('Escreve primeiro o que pretendes criar.'); return }
    const title = description.length > 54 ? description.slice(0, 51).trimEnd() + '…' : description
    const kind = /documento|relatório|relatorio|proposta|trabalho académico/i.test(description) ? 'Documento' : 'Apresentação'
    const item = { id: `local-${Date.now()}`, name: title, type: kind, date: 'Agora', style: kind === 'Documento' ? 'cover-report' : 'cover-blue', detail: kind === 'Documento' ? 'Novo documento' : 'Nova apresentação', description }
    setProjects((current: any[]) => [item, ...current])
    setPrompt('')
    setActive(kind === 'Documento' ? 'Documentos' : 'Apresentações')
    notify('Projecto criado e guardado neste dispositivo. A geração por IA será ligada quando o motor estiver integrado.')
  }

  return <div className="avero-app">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-symbol">A</div><span>AVERO</span><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <button className="new-project" onClick={() => { setActive('IA Criativa'); setMobileNav(false) }}><Plus size={18}/> Novo Projecto</button>
      <div className="side-scroll">
        <div className="nav-caption">ESPAÇO DE TRABALHO</div>
        {nav.slice(0, 13).map(([label, Icon]) => <button key={label} className={`nav-link ${active === label ? 'selected' : ''}`} onClick={() => { setActive(label); setMobileNav(false) }}><Icon size={17}/><span>{label}</span></button>)}
        <div className="nav-caption settings-caption">CONTA</div>
        {nav.slice(13).map(([label, Icon]) => <button key={label} className={`nav-link ${active === label ? 'selected' : ''}`} onClick={() => { setActive(label); setMobileNav(false) }}><Icon size={17}/><span>{label}</span></button>)}
      </div>
      <div className="sidebar-plan"><div className="plan-top"><span className="crown">♛</span><b>Plano Pro</b><span className="plan-pill">PRO</span></div><strong>2.750 créditos</strong><div className="credit-track"><i/></div><button onClick={() => setActive('Plano e Créditos')}>Gerir Plano <ArrowRight size={13}/></button></div>
      <button className="profile"><span className="avatar">KC</span><span><b>O meu perfil</b><small>Conta pessoal</small></span><ChevronDown size={15}/></button>
    </aside>
    {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Fechar menu"/>}
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={20}/></button><div className="global-search"><Search size={17}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Pesquisar no AVERO..."/><kbd>⌘ K</kbd></div><div className="top-right"><button className="icon-btn" onClick={() => notify('Não tens notificações novas.')}><Bell size={18}/><i/></button><span className="flag">🇦🇴</span><button className="icon-btn"><ChevronDown size={15}/></button></div></header>
      {active === 'Início' ? <div className="dashboard">
        <section className="welcome"><div><div className="overline"><span/> O TEU ESPAÇO CRIATIVO</div><h1>Olá! Vamos criar algo<br/><em>extraordinário?</em></h1><p>Transforma as tuas ideias em trabalho pronto a editar e partilhar.</p></div><button className="blue-button" onClick={() => setActive('IA Criativa')}><Plus size={17}/> Novo Projecto</button></section>
        <section className="quick-grid">{quick.map((item, i) => <button key={item.name} className="quick-card" onClick={() => setActive(item.name === 'Design Gráfico' ? 'Biblioteca de Recursos' : item.name === 'Conteúdo Social' ? 'Conteúdos Sociais' : item.name === 'Website' ? 'Websites' : item.name === 'Apresentação' ? 'Apresentações' : 'Documentos')}><span className={`quick-icon ${item.tone}`}><item.icon size={19}/></span><b>{item.name}</b><small>{item.description}</small></button>)}</section>
        <section className="ai-banner"><div className="ai-symbol"><Sparkles size={20}/></div><div className="ai-copy"><b>Descreve o que pretendes criar</b><small>A IA ajuda-te a transformar a ideia num trabalho completo.</small></div><div className="ai-input"><input value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => e.key === 'Enter' && create()} placeholder="Ex.: Cria uma apresentação sobre inovação..."/><button onClick={create}>Criar com IA <ArrowRight size={15}/></button></div></section>
        <section className="projects-head"><div><h2>Os Meus Projectos</h2><p>Continua o teu trabalho onde o deixaste.</p></div><button className="plain-link" onClick={() => setActive('Os Meus Projectos')}>Ver todos <ArrowRight size={14}/></button></section>
        <section className="project-grid">{filtered.map(p => <button className="project-card" key={p.name} onClick={() => setActive(p.type === 'Documento' ? 'Documentos' : p.type === 'Website' ? 'Websites' : p.type === 'Conteúdo social' ? 'Conteúdos Sociais' : 'Apresentações')}><div className={`project-cover ${p.style}`}><span>AVERO</span><b>{p.name}</b><i/></div><div className="project-meta"><div><b>{p.name}</b><small>{p.type} · {p.detail}</small></div><MoreHorizontal size={17}/></div><small className="project-date">{p.date}</small></button>)}</section>
        <section className="bottom-grid"><div className="mini-panel"><div className="panel-heading"><b>Actividade recente</b><button onClick={() => setActive('Histórico')}>Ver histórico</button></div><div className="activity-row"><span className="activity-icon"><FileText size={16}/></span><span><b>Relatório Anual 2026</b><small>Documento actualizado</small></span><time>Há 2 h</time></div><div className="activity-row"><span className="activity-icon"><Presentation size={16}/></span><span><b>Apresentação Empresarial</b><small>Apresentação editada</small></span><time>Ontem</time></div></div><div className="mini-panel usage"><div className="panel-heading"><b>Utilização do plano</b><button onClick={() => setActive('Plano e Créditos')}>Detalhes</button></div><div className="usage-line"><span>Apresentações</span><b>45%</b><i><em style={{width:'45%'}}/></i></div><div className="usage-line"><span>Documentos</span><b>32%</b><i><em style={{width:'32%'}}/></i></div><div className="usage-line"><span>Imagens</span><b>23%</b><i><em style={{width:'23%'}}/></i></div></div></section>
      </div> : <WorkspacePage active={active} onBack={() => setActive('Início')} notify={notify}/>}
      <footer className="footer"><span>AVERO <b>·</b> A tua ideia. O teu trabalho. A tua criação.</span><span>Português (Portugal) <b>·</b> Kz</span></footer>
    </main>
    {toast && <div className="toast"><span>{toast}</span><button onClick={() => setToast('')}><X size={15}/></button></div>}
  </div>
}

function WorkspacePage({active, onBack, notify}: {active:string; onBack:()=>void; notify:(s:string)=>void}) {
  const descriptions: Record<string,string> = {
    'Os Meus Projectos':'Todos os teus trabalhos, organizados num só lugar.',
    'Modelos':'Começa com uma estrutura profissional e adapta-a à tua ideia.',
    'Biblioteca de Recursos':'Imagens, ícones, ilustrações, fundos e elementos visuais.',
    'IA Criativa':'Descreve o resultado que pretendes e prepara a tua criação.',
    'Documentos':'Cria relatórios, propostas, trabalhos académicos e documentos extensos.',
    'Apresentações':'Cria apresentações com slides visualmente distintos e editáveis.',
    'Websites':'Desenha páginas e experiências digitais.',
    'Conteúdos Sociais':'Cria publicações, cartazes e carrosséis para as tuas redes.',
    'Gráficos e Dados':'Transforma dados fornecidos por ti em visualizações claras.',
    'Identidade Visual':'Define cores, tipografia, logótipo e regras da tua marca.',
    'Histórico':'Consulta actividade e recupera versões anteriores.',
    'Equipa e Partilha':'Partilha projectos e trabalha em conjunto.',
    'Definições':'Controla as tuas preferências e os dados da tua conta.',
    'Plano e Créditos':'Acompanha a utilização e gere o teu plano.',
    'Ajuda e Suporte':'Encontra respostas e apoio para utilizar o AVERO.',
  }
  const isEditor = active === 'Apresentações' || active === 'Documentos'
  return <div className="workspace-page">
    <div className="workspace-breadcrumb"><button onClick={onBack}>Início</button><span>/</span>{active}</div>
    <div className="workspace-title"><div><div className="overline"><span/> AVERO WORKSPACE</div><h1>{active}</h1><p>{descriptions[active]}</p></div><button className="blue-button" onClick={() => notify('Esta funcionalidade será ligada ao motor de criação na próxima fase.')}><Plus size={17}/> Nova criação</button></div>
    {isEditor ? <div className="editor-preview"><div className="editor-tabs"><b>{active === 'Apresentações' ? 'Editor de Apresentações' : 'Editor de Documentos'}</b>{['Editor','Design','IA','Elementos','Camadas','Comentários','Definições'].map(t=><button key={t} onClick={()=>notify('Painel '+t+' seleccionado.')}>{t}</button>)}<button className="blue-button small" onClick={()=>notify('A exportação será activada quando o editor estiver implementado.')}>Exportar</button></div><div className="editor-body"><aside className="slide-list">{[1,2,3,4].map(n=><div key={n} className="slide-thumb"><span>{n}</span><div><b>{n===1?'A tua ideia':n===2?'Objectivos':n===3?'Soluções':'Resultados'}</b><i/></div></div>)}<button onClick={()=>notify('Novo elemento preparado.')}>+ Adicionar página</button></aside><div className="canvas"><div className="canvas-page"><span className="canvas-logo">A AVERO</span><h2>{active === 'Apresentações' ? 'Transforma as tuas ideias em realidade' : 'Um documento com qualidade editorial'}</h2><p>Cria, edita, apresenta e partilha com a potência da IA.</p><div className="canvas-art"/></div><div className="canvas-controls"><button>−</button><span>100%</span><button>+</button><button><Play size={13}/> Apresentar</button></div></div><aside className="design-panel"><b>Design</b><small>Tema</small><div className="theme-swatches"><i/><i/><i/></div><small>Cores</small><div className="color-dots"><i/><i/><i/><i/></div><small>Tipografia</small><button className="select-fake">Inter <ChevronDown size={13}/></button><small>Plano de fundo</small><div className="background-options"><button>Cor</button><button>Imagem</button><button>Gradiente</button></div></aside></div></div> : <div className="content-placeholder"><div className="placeholder-icon"><Sparkles size={25}/></div><h2>O teu espaço de {active.toLowerCase()}</h2><p>Estamos a preparar esta área para funcionar com a mesma experiência visual do AVERO.</p><div className="placeholder-cards"><div><Layers3/><b>Organizado</b><small>Conteúdo num espaço claro.</small></div><div><Zap/><b>Inteligente</b><small>Ferramentas ligadas ao teu fluxo.</small></div><div><Check/><b>Pronto a editar</b><small>Controlo sobre o resultado final.</small></div></div><button className="outline-button" onClick={onBack}>Voltar ao início</button></div>}
  </div>
}

export default App
