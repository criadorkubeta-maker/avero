import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Inline editable text. The text node is rendered once (so typing never jumps the
 * caret) and is only rewritten from outside when the value changes while unfocused.
 */
export default function Editable({
  value,
  onChange,
  editable = true,
  as: Tag = "div",
  className,
  placeholder,
  style,
}) {
  const ref = useRef(null);
  const initial = useRef(value || "");
  const timer = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (document.activeElement === node) return;
    if (node.innerText !== (value || "")) node.innerText = value || "";
  }, [value]);

  return (
    <Tag
      ref={ref}
      contentEditable={editable}
      suppressContentEditableWarning
      spellCheck={false}
      style={style}
      data-placeholder={placeholder}
      onInput={(event) => {
        if (!editable) return;
        const text = event.currentTarget.innerText;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          onChange?.(text.replace(/\n{3,}/g, "\n\n").trim());
        }, 600);
      }}
      onBlur={(event) => {
        if (!editable) return;
        clearTimeout(timer.current);
        const next = event.currentTarget.innerText.replace(/\n{3,}/g, "\n\n").trim();
        if (next !== (value || "")) onChange?.(next);
      }}
      className={cn(
        "outline-none",
        editable && "cursor-text rounded-sm transition-shadow focus:shadow-[0_0_0_2px_rgba(37,99,235,0.65)]",
        editable && !value && "before:text-current before:opacity-30 before:content-[attr(data-placeholder)]",
        className,
      )}
    >
      {initial.current}
    </Tag>
  );
}