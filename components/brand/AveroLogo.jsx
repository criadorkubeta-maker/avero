import { useId } from "react";
import { cn } from "@/lib/utils";

// AVERO brand mark: geometric "A" in two blues wrapped by a cyan orbit,
// with the typographic wordmark and the signature underline.
export function AveroMark({ className }) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 40" className={cn("h-8 w-8", className)} role="img" aria-label="AVERO">
      <defs>
        <linearGradient id={`${id}-leg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0088FF" />
          <stop offset="100%" stopColor="#00D4FF" />
        </linearGradient>
        <linearGradient id={`${id}-ring`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#00D4FF" stopOpacity="0.15" />
          <stop offset="55%" stopColor="#00D4FF" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <path d="M20 3.5 9.6 33.4a1.6 1.6 0 0 0 1.5 2.1h4.4L20 19.2Z" fill="#0050D1" />
      <path d="M20 3.5 30.4 33.4a1.6 1.6 0 0 1-1.5 2.1h-4.4L20 19.2Z" fill={`url(#${id}-leg)`} />
      <ellipse
        cx="20"
        cy="21.5"
        rx="17.5"
        ry="6.2"
        fill="none"
        stroke={`url(#${id}-ring)`}
        strokeWidth="1.6"
        transform="rotate(-18 20 21.5)"
      />
    </svg>
  );
}

export default function AveroLogo({ className, markClassName, showWord = true }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <AveroMark className={markClassName} />
      {showWord && (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[1.05rem] font-extrabold tracking-[0.22em] text-white">AVERO</span>
          <span className="mt-1 h-[2px] w-full rounded-full bg-gradient-to-r from-[#0088FF] via-[#00D4FF] to-transparent" />
        </span>
      )}
    </span>
  );
}