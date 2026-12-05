import type { MouseEvent, ReactNode } from "react";
import { Coffee } from "lucide-react";
import { scrollToId } from "./anim";
import { kofi } from "./content";

export const WRAP = "px-5 sm:px-6 md:px-10 lg:px-14";
export const pixel = "font-pixel inline-block align-baseline text-[1.25em] leading-none font-normal";
export const fullNameParts = ["Arnold", "Jonah"] as const;

/** Link to the Ko-fi page. Pass className for the look and label/href to override. */
export function Kofi({ label = kofi.label, href = kofi.url, className = "", ...rest }: { label?: string; href?: string; className?: string } & Record<string, unknown>) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={`inline-flex items-center gap-2 whitespace-nowrap transition-colors ${className}`} {...rest}>
      <Coffee size={16} /> {label}
    </a>
  );
}

/** Link handler that scrolls to a section with GSAP. */
export function go(id: string) {
  return (e: MouseEvent) => {
    e.preventDefault();
    scrollToId(id);
  };
}

export function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-label="Arnold Jonah" role="img">
      <path fill="currentColor" d="M0 28 8 0h6l8 28h-6l-1.300-6H7.300L6 28Zm8.400-11h5.200L11 6Z" />
      <path fill="currentColor" d="M22 0h6v21q0 7-8 7v-5q2 0 2-3Z" />
    </svg>
  );
}

/** Splits text into words that can slide up out of a mask (animated by GSAP). */
export function Words({ text, variant = "plain" }: { text: string; variant?: "plain" | "pixel" | "accent" }) {
  const cls = variant === "plain" ? "" : variant === "pixel" ? pixel : `${pixel} text-brand`;
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <span className={`word inline-block ${cls}`}>{w}</span>
          </span>
        </span>
      ))}
    </>
  );
}

export function Title({ sub, lead, accent, accentVariant = "accent", children }: { sub: string; lead: string; accent?: string; accentVariant?: "pixel" | "accent"; children?: ReactNode }) {
  return (
    <div className="mb-10 md:mb-14">
      <p data-reveal="up" className="font-pixel mb-3 text-lg tracking-widest uppercase opacity-70">{sub}</p>
      <h2 data-reveal="words" className="text-4xl leading-none tracking-tight text-balance uppercase md:text-6xl">
        <Words text={lead} />
        {accent && <> <Words text={accent} variant={accentVariant} /></>}
      </h2>
      {children && <p data-reveal="up" className="mt-6 max-w-[52ch] text-lg leading-relaxed opacity-75">{children}</p>}
    </div>
  );
}
