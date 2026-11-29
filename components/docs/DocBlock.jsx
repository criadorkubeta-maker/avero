import { ArrowDown, ArrowUp, ImagePlus, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Editable from "@/components/editor/Editable";

export default function DocBlock({ block, onChange, onRemove, onMove, onPickImage }) {
  const controls = (
    <div className="mb-1 flex items-center justify-end gap-0.5 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100">
      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => onMove(-1)} aria-label="Mover para cima">
        <ArrowUp className="h-3.5 w-3.5" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => onMove(1)} aria-label="Mover para baixo">
        <ArrowDown className="h-3.5 w-3.5" />
      </Button>
      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={onRemove} aria-label="Eliminar bloco">
        <Trash2 className="h-3.5 w-3.5 text-destructive" />
      </Button>
    </div>
  );

  return (
    <div className="group relative rounded-lg py-1 hover:bg-slate-50">
      {controls}
      {block.type === "heading" && (
        <Editable
          as="h2"
          value={block.text}
          onChange={(value) => onChange({ ...block, text: value })}
          placeholder="Título da secção"
          className="font-heading text-[1.6rem] font-extrabold leading-tight text-slate-900"
        />
      )}

      {block.type === "paragraph" && (
        <Editable
          as="div"
          value={block.text}
          onChange={(value) => onChange({ ...block, text: value })}
          placeholder="Escreva o parágrafo…"
          className="whitespace-pre-wrap text-[0.95rem] leading-relaxed text-slate-700"
        />
      )}

      {block.type === "list" && (
        <Editable
          as="div"
          value={block.text}
          onChange={(value) => onChange({ ...block, text: value })}
          placeholder="Uma linha por ponto"
          className="whitespace-pre-wrap rounded-md bg-slate-50 p-3 text-[0.95rem] leading-relaxed text-slate-700"
        />
      )}

      {block.type === "table" && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {(block.rows || []).map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="border border-slate-200 p-0">
                      <input
                        value={cell}
                        onChange={(event) => {
                          const rows = block.rows.map((current, index) =>
                            index === rowIndex ? current.map((value, position) => (position === cellIndex ? event.target.value : value)) : current,
                          );
                          onChange({ ...block, rows });
                        }}
                        className={`w-full bg-transparent px-2 py-1.5 text-slate-700 outline-none focus:bg-blue-50 ${
                          rowIndex === 0 ? "font-semibold" : ""
                        }`}
                        placeholder={rowIndex === 0 ? "Cabeçalho" : ""}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-1 gap-1 text-xs"
            onClick={() => {
              const width = block.rows?.[0]?.length || 3;
              onChange({ ...block, rows: [...(block.rows || []), Array.from({ length: width }, () => "")] });
            }}
          >
            <Plus className="h-3 w-3" /> Adicionar linha
          </Button>
        </div>
      )}

      {block.type === "image" && (
        <figure className="space-y-2">
          {block.url ? (
            <img src={block.url} alt={block.caption || ""} className="w-full rounded-lg object-cover" />
          ) : (
            <button
              type="button"
              onClick={onPickImage}
              className="flex h-40 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 text-sm text-slate-500"
            >
              <ImagePlus className="h-5 w-5" /> Escolher imagem
            </button>
          )}
          <Input
            value={block.caption || ""}
            onChange={(event) => onChange({ ...block, caption: event.target.value })}
            placeholder="Legenda da imagem"
            className="border-slate-200 bg-white text-slate-700"
          />
          <Button type="button" variant="outline" size="sm" onClick={onPickImage}>
            Substituir imagem
          </Button>
        </figure>
      )}
    </div>
  );
}