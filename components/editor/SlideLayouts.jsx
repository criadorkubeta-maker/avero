import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Editable from "@/components/editor/Editable";

const CHART_COLORS = ["#2563EB", "#0EA5E9", "#1D4ED8", "#38BDF8", "#60A5FA"];

// Enquadramento controlado: nunca estica a imagem, só recorta com ponto focal.
export function imageStyle(content) {
  const style = content?.image_style || {};
  return {
    objectFit: "cover",
    objectPosition: `${Math.round((style.focalX ?? 0.5) * 100)}% ${Math.round((style.focalY ?? 0.5) * 100)}%`,
    transform: `scale(${style.zoom || 1})`,
    opacity: style.opacity ?? 1,
    filter: `brightness(${style.brightness ?? 1}) contrast(${style.contrast ?? 1})`,
  };
}

export function palette(theme) {
  if (theme === "escuro") {
    return { bg: "#0B1220", ink: "#FFFFFF", sub: "#94A3B8", panel: "#16202F", line: "#243044" };
  }
  if (theme === "azul") {
    return { bg: "#0B1F4B", ink: "#FFFFFF", sub: "#BFDBFE", panel: "rgba(255,255,255,0.08)", line: "rgba(255,255,255,0.18)" };
  }
  return { bg: "#FFFFFF", ink: "#0B1220", sub: "#475569", panel: "#F1F5F9", line: "#E2E8F0" };
}

function Title({ value, onChange, editable, colors }) {
  return (
    <Editable
      as="h2"
      value={value}
      onChange={onChange}
      editable={editable}
      placeholder="Título do cartão"
      className="font-heading font-extrabold leading-[1.08] tracking-tight"
      style={{ fontSize: 52, color: colors.ink }}
    />
  );
}

function ChartBlock({ chart, colors, accent }) {
  const series = chart?.series || [];
  if (!series.length) {
    return (
      <div
        className="flex h-[360px] w-full flex-col items-center justify-center rounded-2xl border border-dashed text-center"
        style={{ borderColor: colors.line, background: colors.panel, color: colors.sub }}
      >
        <p className="font-heading text-xl font-bold" style={{ color: colors.ink }}>
          Sem dados no gráfico
        </p>
        <p className="mt-2 max-w-md text-sm">
          Introduza os valores no painel de design. A AVERO só apresenta números fornecidos por si.
        </p>
      </div>
    );
  }

  const grid = <CartesianGrid strokeDasharray="3 3" stroke={colors.line} vertical={false} />;
  const axis = { stroke: colors.sub, fontSize: 14 };

  if (chart.type === "pie") {
    return (
      <ResponsiveContainer width="100%" height={360}>
        <PieChart>
          <Pie data={series} dataKey="value" nameKey="label" outerRadius={140} label={(entry) => entry.label}>
            {series.map((entry, index) => (
              <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    );
  }

  if (chart.type === "line") {
    return (
      <ResponsiveContainer width="100%" height={360}>
        <LineChart data={series}>
          {grid}
          <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
          <YAxis tick={axis} axisLine={false} tickLine={false} />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke={accent} strokeWidth={4} dot={{ r: 5 }} />
        </LineChart>
      </ResponsiveContainer>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={360}>
      <BarChart data={series}>
        {grid}
        <XAxis dataKey="label" tick={axis} axisLine={false} tickLine={false} />
        <YAxis tick={axis} axisLine={false} tickLine={false} />
        <Tooltip />
        <Bar dataKey="value" radius={[8, 8, 0, 0]}>
          {series.map((entry, index) => (
            <Cell key={entry.label} fill={CHART_COLORS[index % CHART_COLORS.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function SlideLayouts({ content, layout, theme, accent, editable, onPatch }) {
  const colors = palette(theme);
  const patch = (partial) => onPatch?.(partial);

  const bodyStyle = { fontSize: 24, lineHeight: 1.6, color: colors.sub };
  const eyebrow = content.eyebrow ? (
    <Editable
      value={content.eyebrow}
      onChange={(v) => patch({ eyebrow: v })}
      editable={editable}
      placeholder="Etiqueta"
      className="mb-5 font-semibold uppercase"
      style={{ fontSize: 16, letterSpacing: "0.22em", color: accent }}
    />
  ) : null;

  if (layout === "capa") {
    const role = content.image_role || (content.image_url ? "destaque" : "nenhuma");
    const coverTitle = (
      <Editable
        as="h1"
        value={content.title}
        onChange={(v) => patch({ title: v })}
        editable={editable}
        placeholder="Título da apresentação"
        className="font-heading font-extrabold leading-[1.03] tracking-tight"
        style={{ fontSize: 78, color: colors.ink }}
      />
    );
    const coverSubtitle = (
      <Editable
        as="p"
        value={content.subtitle}
        onChange={(v) => patch({ subtitle: v })}
        editable={editable}
        placeholder="Subtítulo"
        className="mt-6 max-w-[620px]"
        style={{ fontSize: 26, lineHeight: 1.45, color: colors.sub }}
      />
    );

    if (content.image_url && role === "destaque") {
      return (
        <div className="relative h-full overflow-hidden rounded-2xl">
          <img
            src={content.image_url}
            alt={content.image_caption || ""}
            className="absolute inset-0 h-full w-full"
            style={imageStyle(content)}
            crossOrigin="anonymous"
          />
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(90deg, rgba(5,9,18,0.94) 0%, rgba(5,9,18,0.78) 54%, rgba(5,9,18,0.22) 100%)" }}
          />
          <div className="relative flex h-full max-w-[780px] flex-col justify-center" style={{ padding: "0 28px" }}>
            <Editable
              value={content.eyebrow}
              onChange={(v) => patch({ eyebrow: v })}
              editable={editable}
              placeholder="Etiqueta"
              className="mb-5 font-semibold uppercase"
              style={{ fontSize: 16, letterSpacing: "0.22em", color: "#93C5FD" }}
            />
            <Editable
              as="h1"
              value={content.title}
              onChange={(v) => patch({ title: v })}
              editable={editable}
              placeholder="Título da apresentação"
              className="font-heading font-extrabold leading-[1.03] tracking-tight"
              style={{ fontSize: 76, color: "#FFFFFF" }}
            />
            <Editable
              as="p"
              value={content.subtitle}
              onChange={(v) => patch({ subtitle: v })}
              editable={editable}
              placeholder="Subtítulo"
              className="mt-6 max-w-[620px]"
              style={{ fontSize: 25, lineHeight: 1.45, color: "rgba(255,255,255,0.84)" }}
            />
            <div className="mt-10 h-1.5 w-24 rounded-full" style={{ background: accent }} />
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full items-stretch gap-10">
        <div className="flex flex-1 flex-col justify-center">
          {eyebrow}
          {coverTitle}
          {coverSubtitle}
          <div className="mt-10 h-1.5 w-24 rounded-full" style={{ background: accent }} />
        </div>
        {content.image_url && (
          <figure className="w-[400px] shrink-0 overflow-hidden rounded-2xl" style={{ background: colors.panel }}>
            <img
              src={content.image_url}
              alt={content.image_caption || ""}
              className="h-full w-full"
              style={imageStyle(content)}
              crossOrigin="anonymous"
            />
          </figure>
        )}
      </div>
    );
  }

  if (layout === "texto") {
    const role = content.image_role || (content.image_url ? "lateral" : "nenhuma");
    const body = (
      <Editable
        as="div"
        value={content.body}
        onChange={(v) => patch({ body: v })}
        editable={editable}
        placeholder="Escreva o conteúdo…"
        className="mt-8 whitespace-pre-wrap"
        style={bodyStyle}
      />
    );

    if (content.image_url && role === "lateral") {
      return (
        <div className="flex h-full flex-col">
          {eyebrow}
          <div className="flex min-h-0 flex-1 gap-10">
            <div className="flex min-w-0 flex-[1.4] flex-col">
              <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
              <div className="mt-6 h-[3px] w-16 shrink-0 rounded-full" style={{ background: accent }} />
              <Editable
                as="div"
                value={content.body}
                onChange={(v) => patch({ body: v })}
                editable={editable}
                placeholder="Escreva o conteúdo…"
                className="mt-6 whitespace-pre-wrap"
                style={{ ...bodyStyle, fontSize: 21 }}
              />
            </div>
            <figure className="flex w-[36%] shrink-0 flex-col overflow-hidden rounded-2xl" style={{ background: colors.panel }}>
              <img
                src={content.image_url}
                alt={content.image_caption || ""}
                className="min-h-0 w-full flex-1"
                style={imageStyle(content)}
                crossOrigin="anonymous"
              />
              {content.image_caption && (
                <figcaption className="px-4 py-3" style={{ fontSize: 14, color: colors.sub }}>
                  {content.image_caption}
                </figcaption>
              )}
            </figure>
          </div>
        </div>
      );
    }

    if (content.image_url && role === "apoio") {
      return (
        <div className="flex h-full flex-col">
          {eyebrow}
          <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
          <div className="mt-6 h-[3px] w-16 shrink-0 rounded-full" style={{ background: accent }} />
          <div className="mt-6 flex min-h-0 flex-1 gap-8">
            <div className="min-w-0 flex-1">{body}</div>
            <figure className="w-[300px] shrink-0 self-start overflow-hidden rounded-xl" style={{ background: colors.panel }}>
              <img
                src={content.image_url}
                alt={content.image_caption || ""}
                className="h-[190px] w-full"
                style={imageStyle(content)}
                crossOrigin="anonymous"
              />
              {content.image_caption && (
                <figcaption className="px-3 py-2" style={{ fontSize: 13, color: colors.sub }}>
                  {content.image_caption}
                </figcaption>
              )}
            </figure>
          </div>
        </div>
      );
    }

    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-8 h-[3px] w-16 rounded-full" style={{ background: accent }} />
        <div className="max-w-[980px]">{body}</div>
      </div>
    );
  }

  if (layout === "duas_colunas" || layout === "comparacao") {
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-10 grid flex-1 grid-cols-2 gap-6">
          {(content.columns || []).slice(0, 2).map((column, index) => (
            <div key={index} className="rounded-2xl p-8" style={{ background: colors.panel, border: `1px solid ${colors.line}` }}>
              <Editable
                as="h3"
                value={column.title}
                onChange={(v) => {
                  const columns = [...(content.columns || [])];
                  columns[index] = { ...column, title: v };
                  patch({ columns });
                }}
                editable={editable}
                placeholder="Título da coluna"
                className="font-heading font-bold"
                style={{ fontSize: 28, color: colors.ink }}
              />
              <Editable
                as="div"
                value={column.body}
                onChange={(v) => {
                  const columns = [...(content.columns || [])];
                  columns[index] = { ...column, body: v };
                  patch({ columns });
                }}
                editable={editable}
                placeholder="Conteúdo da coluna"
                className="mt-4 whitespace-pre-wrap"
                style={{ fontSize: 20, lineHeight: 1.6, color: colors.sub }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "lista_numerada") {
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-8 space-y-4">
          {(content.bullets || []).slice(0, 6).map((bullet, index) => (
            <div key={index} className="flex items-start gap-5">
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-heading text-lg font-bold text-white"
                style={{ background: accent }}
              >
                {index + 1}
              </span>
              <Editable
                as="div"
                value={bullet}
                onChange={(v) => {
                  const bullets = [...(content.bullets || [])];
                  bullets[index] = v;
                  patch({ bullets });
                }}
                editable={editable}
                placeholder="Ponto"
                className="pt-1.5"
                style={{ fontSize: 23, lineHeight: 1.45, color: colors.ink }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "citacao") {
    const quote = content.quote || {};
    return (
      <div className="flex h-full flex-col justify-center">
        <div className="font-heading leading-none" style={{ fontSize: 120, color: accent }}>
          “
        </div>
        <Editable
          as="blockquote"
          value={quote.text}
          onChange={(v) => patch({ quote: { ...quote, text: v } })}
          editable={editable}
          placeholder="Frase em destaque"
          className="max-w-[1000px] font-heading font-bold leading-[1.25]"
          style={{ fontSize: 46, color: colors.ink }}
        />
        <div className="mt-8 flex items-center gap-3">
          <div className="h-[2px] w-10" style={{ background: accent }} />
          <Editable
            as="span"
            value={quote.author}
            onChange={(v) => patch({ quote: { ...quote, author: v } })}
            editable={editable}
            placeholder="Autor"
            className="font-semibold"
            style={{ fontSize: 20, color: colors.ink }}
          />
          <Editable
            as="span"
            value={quote.role}
            onChange={(v) => patch({ quote: { ...quote, role: v } })}
            editable={editable}
            placeholder="Função"
            style={{ fontSize: 18, color: colors.sub }}
          />
        </div>
      </div>
    );
  }

  if (layout === "numeros") {
    const stats = content.stats || [];
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-10 grid flex-1 grid-cols-3 items-center gap-6">
          {stats.slice(0, 4).map((stat, index) => (
            <div key={index} className="rounded-2xl p-7" style={{ background: colors.panel, border: `1px solid ${colors.line}` }}>
              <Editable
                as="div"
                value={stat.value}
                onChange={(v) => {
                  const next = [...stats];
                  next[index] = { ...stat, value: v };
                  patch({ stats: next });
                }}
                editable={editable}
                placeholder="[valor]"
                className="font-heading font-extrabold leading-none"
                style={{ fontSize: 64, color: accent }}
              />
              <Editable
                as="div"
                value={stat.label}
                onChange={(v) => {
                  const next = [...stats];
                  next[index] = { ...stat, label: v };
                  patch({ stats: next });
                }}
                editable={editable}
                placeholder="Indicador"
                className="mt-4"
                style={{ fontSize: 20, color: colors.sub }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "cronologia") {
    const items = content.items || [];
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-12 flex flex-1 items-start gap-4">
          {items.slice(0, 5).map((item, index) => (
            <div key={index} className="relative flex-1">
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full" style={{ background: accent }} />
                <span className="h-[2px] flex-1" style={{ background: colors.line }} />
              </div>
              <Editable
                as="div"
                value={item.label}
                onChange={(v) => {
                  const next = [...items];
                  next[index] = { ...item, label: v };
                  patch({ items: next });
                }}
                editable={editable}
                placeholder="Fase"
                className="mt-4 font-semibold uppercase"
                style={{ fontSize: 14, letterSpacing: "0.14em", color: accent }}
              />
              <Editable
                as="div"
                value={item.value}
                onChange={(v) => {
                  const next = [...items];
                  next[index] = { ...item, value: v };
                  patch({ items: next });
                }}
                editable={editable}
                placeholder="Título"
                className="mt-2 font-heading font-bold"
                style={{ fontSize: 24, color: colors.ink }}
              />
              <Editable
                as="div"
                value={item.description}
                onChange={(v) => {
                  const next = [...items];
                  next[index] = { ...item, description: v };
                  patch({ items: next });
                }}
                editable={editable}
                placeholder="Descrição"
                className="mt-2"
                style={{ fontSize: 17, lineHeight: 1.5, color: colors.sub }}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (layout === "grafico") {
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-4 flex-1">
          <ChartBlock chart={content.chart} colors={colors} accent={accent} />
        </div>
        <div className="mt-2 flex items-end justify-between gap-6">
          <Editable
            as="div"
            value={content.body}
            onChange={(v) => patch({ body: v })}
            editable={editable}
            placeholder="Leitura do gráfico"
            className="max-w-[760px]"
            style={{ fontSize: 17, color: colors.sub }}
          />
          <p className="shrink-0 text-right" style={{ fontSize: 14, color: colors.sub }}>
            Fonte: {content.chart?.source || "a indicar"}
          </p>
        </div>
      </div>
    );
  }

  if (layout === "funil") {
    const items = content.items || [];
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-8 flex flex-1 flex-col justify-center gap-3">
          {items.slice(0, 5).map((item, index) => {
            const width = 100 - index * 14;
            return (
              <div
                key={index}
                className="mx-auto flex items-center justify-between rounded-xl px-7 py-4"
                style={{ width: `${width}%`, background: index === 0 ? accent : colors.panel, border: `1px solid ${colors.line}` }}
              >
                <div className="min-w-0">
                  <Editable
                    as="div"
                    value={item.label}
                    onChange={(v) => {
                      const next = [...items];
                      next[index] = { ...item, label: v };
                      patch({ items: next });
                    }}
                    editable={editable}
                    placeholder="Etapa"
                    className="font-heading font-bold"
                    style={{ fontSize: 21, color: index === 0 ? "#FFFFFF" : colors.ink }}
                  />
                  <Editable
                    as="div"
                    value={item.description}
                    onChange={(v) => {
                      const next = [...items];
                      next[index] = { ...item, description: v };
                      patch({ items: next });
                    }}
                    editable={editable}
                    placeholder="Detalhe"
                    style={{ fontSize: 15, color: index === 0 ? "rgba(255,255,255,0.85)" : colors.sub }}
                  />
                </div>
                <Editable
                  as="div"
                  value={item.value}
                  onChange={(v) => {
                    const next = [...items];
                    next[index] = { ...item, value: v };
                    patch({ items: next });
                  }}
                  editable={editable}
                  placeholder="%"
                  className="font-heading font-extrabold"
                  style={{ fontSize: 26, color: index === 0 ? "#FFFFFF" : accent }}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (layout === "tabela") {
    const headers = content.table?.headers || [];
    const rows = content.table?.rows || [];
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <div className="mt-8 flex-1 overflow-hidden rounded-2xl" style={{ border: `1px solid ${colors.line}` }}>
          {headers.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center" style={{ background: colors.panel, color: colors.sub }}>
              <p style={{ fontSize: 20 }}>Defina os cabeçalhos e as linhas no painel de design.</p>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <thead>
                <tr style={{ background: colors.panel }}>
                  {headers.map((header, index) => (
                    <th
                      key={index}
                      className="font-heading uppercase"
                      style={{
                        padding: "18px 24px",
                        fontSize: 14,
                        letterSpacing: "0.08em",
                        color: colors.ink,
                        borderBottom: `1px solid ${colors.line}`,
                      }}
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, 6).map((row, rowIndex) => (
                  <tr key={rowIndex} style={{ borderBottom: rowIndex < rows.length - 1 ? `1px solid ${colors.line}` : undefined }}>
                    {row.map((cell, cellIndex) => (
                      <td
                        key={cellIndex}
                        style={{
                          padding: "16px 24px",
                          fontSize: 19,
                          color: cellIndex === 0 ? colors.ink : colors.sub,
                          fontWeight: cellIndex === 0 ? 600 : 400,
                        }}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (layout === "galeria") {
    const gallery = (content.gallery || []).filter((item) => item?.url).slice(0, 4);
    return (
      <div className="flex h-full flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        {gallery.length === 0 ? (
          <div
            className="mt-8 flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed text-center"
            style={{ borderColor: colors.line, background: colors.panel, color: colors.sub }}
          >
            <p className="font-heading" style={{ fontSize: 22, color: colors.ink }}>
              Sem imagens na galeria
            </p>
            <p className="mt-2 max-w-md" style={{ fontSize: 16 }}>
              Adicione imagens no painel de design. A grelha adapta-se a 2, 3 ou 4 imagens.
            </p>
          </div>
        ) : (
          <div className={`mt-8 grid min-h-0 flex-1 gap-4 ${gallery.length === 1 ? "grid-cols-1" : "grid-cols-2"}`}>
            {gallery.map((item, index) => (
              <figure key={index} className="flex min-h-0 flex-col overflow-hidden rounded-xl" style={{ background: colors.panel }}>
                <img
                  src={item.url}
                  alt={item.caption || ""}
                  className="min-h-0 w-full flex-1"
                  style={imageStyle({ image_style: item.style })}
                  crossOrigin="anonymous"
                />
                {item.caption && (
                  <figcaption className="px-3 py-2" style={{ fontSize: 13, color: colors.sub }}>
                    {item.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex h-full gap-8">
      <div className="flex flex-1 flex-col">
        {eyebrow}
        <Title value={content.title} onChange={(v) => patch({ title: v })} editable={editable} colors={colors} />
        <Editable
          as="div"
          value={content.body}
          onChange={(v) => patch({ body: v })}
          editable={editable}
          placeholder="Escreva livremente…"
          className="mt-6 whitespace-pre-wrap"
          style={bodyStyle}
        />
        {(content.bullets || []).length > 0 && (
          <ul className="mt-6 space-y-2">
            {content.bullets.map((bullet, index) => (
              <li key={index} className="flex gap-3" style={{ fontSize: 19, color: colors.ink }}>
                <span style={{ color: accent }}>•</span>
                <Editable
                  as="span"
                  value={bullet}
                  onChange={(v) => {
                    const bullets = [...content.bullets];
                    bullets[index] = v;
                    patch({ bullets });
                  }}
                  editable={editable}
                  placeholder="Ponto"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      {content.image_url && (
        <img
          src={content.image_url}
          alt={content.image_caption || ""}
          className="h-[420px] w-[380px] shrink-0 rounded-2xl"
          style={imageStyle(content)}
          crossOrigin="anonymous"
        />
      )}
    </div>
  );
}