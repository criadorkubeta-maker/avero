export default function DocPage({ project, title, page, total, children }) {
  return (
    <div className="rounded-xl bg-white px-5 py-7 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.6)] sm:px-10 sm:py-10">
      <div className="mb-6 flex items-center justify-between border-b border-slate-200 pb-2 text-[0.7rem] uppercase tracking-wider text-slate-400">
        <span className="truncate">{project.header_text || title}</span>
        <span>AVERO</span>
      </div>

      <div className="space-y-3">{children}</div>

      <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-3 text-[0.7rem] text-slate-400">
        <span>{project.footer_text || "AVERO"}</span>
        <span>
          Página {page} de {total}
        </span>
      </div>
    </div>
  );
}