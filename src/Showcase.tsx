import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { gsap } from "gsap";
import { prefersReducedMotion } from "./anim";
import { packs } from "./loadPacks";
import type { Pack } from "./types";
import { kofi } from "./content";
import { Kofi, Title, WRAP, Words } from "./ui";

const pad = (n: number) => String(n).padStart(2, "0");
const insetFrom = (r: DOMRect) => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`;
const kind = (p: Pack) => (p.format === "phone" ? "Phone" : "Desktop");

/* How the three wallpapers on a pack card fan out, at rest and on hover. */
const FAN = {
  phone: {
    img: "h-[78%] w-auto",
    rest: (s: number) => ({ xPercent: 38 * s, rotate: 9 * s, y: 14 }),
    hover: (s: number) => ({ xPercent: 58 * s, rotate: 14 * s, y: 6 }),
  },
  desktop: {
    img: "w-[84%] h-auto",
    rest: (s: number) => ({ yPercent: 80 * s, rotate: 3 * s, scale: 0.94 }),
    hover: (s: number) => ({ yPercent: 98 * s, rotate: 5 * s, scale: 0.94 }),
  },
};

/* ------------------------------------------------------------------ pack card */

function PackCard({ pack, onOpen }: { pack: Pack; onOpen: (p: Pack, origin: HTMLElement) => void }) {
  const card = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const hover = useRef<gsap.core.Timeline | null>(null);
  const cfg = FAN[pack.format];
  const [mid, right, left] = [pack.cover, ...pack.images.filter((i) => i !== pack.cover)].slice(0, 3);

  useLayoutEffect(() => {
    const el = card.current!;
    const ctx = gsap.context(() => {
      const pick = (role: string) => el.querySelector<HTMLElement>(`[data-fan='${role}']`);
      const [m, r, l] = [pick("mid"), pick("right"), pick("left")];
      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.9, ease: "expo.out" } });
      if (r) { gsap.set(r, cfg.rest(1)); tl.to(r, cfg.hover(1), 0); }
      if (l) { gsap.set(l, cfg.rest(-1)); tl.to(l, cfg.hover(-1), 0); }
      tl.to(m, { y: -12, scale: 1.04 }, 0).to(el.querySelector("[data-arrow]"), { x: 5, y: -5 }, 0);
      hover.current = tl;
    }, el);
    return () => ctx.revert();
  }, [cfg]);

  const play = () => hover.current?.play();
  const back = () => hover.current?.reverse();
  const photo = "absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2 object-cover shadow-[0_24px_50px_rgba(0,0,0,0.5)] outline outline-1 outline-white/10";

  return (
    <button
      ref={card}
      onClick={() => onOpen(pack, box.current!)}
      onPointerEnter={(e) => e.pointerType === "mouse" && play()}
      onPointerLeave={back}
      onFocus={play}
      onBlur={back}
      aria-label={`Open ${pack.title} pack, ${pack.images.length} wallpapers`}
      className="block w-full text-left"
    >
      <div ref={box} className="relative aspect-[4/5] overflow-hidden bg-coal">
        <div data-parallax="3" className="absolute inset-0">
          {left && <img data-fan="left" src={left} alt="" className={`${photo} ${cfg.img}`} />}
          {right && <img data-fan="right" src={right} alt="" className={`${photo} ${cfg.img}`} />}
          <img data-fan="mid" src={mid} alt="" className={`${photo} ${cfg.img}`} />
        </div>
        {pack.placeholder && <span className="absolute top-3 left-3 bg-ink px-3 py-1 text-xs text-white">Placeholder</span>}
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-2xl uppercase md:text-3xl">{pack.title}</h3>
          <p className="font-pixel mt-1 text-lg text-ash">
            {pack.images.length} wallpapers • {kind(pack)}{pack.year ? ` • ${pack.year}` : ""}
          </p>
        </div>
        <span data-arrow className="mt-1 text-brand"><ArrowUpRight size={28} /></span>
      </div>
    </button>
  );
}

/* ------------------------------------------------------------ wallpaper viewer */

function Viewer({ pack, index, setIndex, onClose }: { pack: Pack; index: number; setIndex: (i: number) => void; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const dir = useRef(0); // 0 until the first next/previous
  const startX = useRef(0);
  const n = pack.images.length;

  const step = (d: number) => {
    dir.current = d;
    setIndex((index + d + n) % n);
  };
  const close = () => {
    if (prefersReducedMotion()) return onClose();
    gsap.to(root.current, { autoAlpha: 0, duration: 0.4, ease: "power2.in", onComplete: onClose });
  };

  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      if (dir.current === 0) {
        gsap.from(root.current, { autoAlpha: 0, duration: 0.5, ease: "power2.out" });
        gsap.from(img.current, { scale: 0.9, y: 50, autoAlpha: 0, duration: 1.1, ease: "expo.out" });
      } else {
        gsap.fromTo(img.current, { x: dir.current * 90, autoAlpha: 0, scale: 0.97 }, { x: 0, autoAlpha: 1, scale: 1, duration: 0.9, ease: "expo.out" });
      }
    }, root);
    return () => ctx.revert();
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    [1, -1].forEach((d) => { new Image().src = pack.images[(index + d + n) % n]; }); // preload neighbours
    return () => window.removeEventListener("keydown", onKey);
  });

  const arrow = "absolute top-1/2 -translate-y-1/2 p-3 transition-colors hover:text-brand";
  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={`${pack.title} wallpaper viewer`}
      className="fixed inset-0 z-50 flex flex-col bg-black/95 text-white backdrop-blur-md select-none"
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        const dx = e.clientX - startX.current;
        if (Math.abs(dx) > 60) step(dx < 0 ? 1 : -1);
      }}
    >
      <div className={`flex items-center justify-between py-4 ${WRAP}`}>
        <div className="font-pixel text-lg leading-tight">
          <p>{pack.title}</p>
          <p className="text-ash" aria-live="polite">{pad(index + 1)} / {pad(n)}</p>
        </div>
        <div className="flex items-center gap-3">
          <Kofi href={pack.download || kofi.url} label="Buy this pack" className="bg-brand px-4 py-2 text-xs tracking-wider text-ink uppercase hover:bg-white" />
          <button autoFocus onClick={close} aria-label="Close viewer" className="p-2 hover:opacity-70"><X size={24} /></button>
        </div>
      </div>
      <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pb-4 md:px-24 md:pb-8">
        <img
          ref={img}
          src={pack.images[index]}
          alt={`${pack.title} wallpaper ${index + 1} of ${n}`}
          draggable={false}
          className="max-h-full max-w-full object-contain shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
        />
        {n > 1 && (
          <>
            <button aria-label="Previous wallpaper" onClick={() => step(-1)} className={`${arrow} left-1 md:left-8`}><ArrowLeft size={28} /></button>
            <button aria-label="Next wallpaper" onClick={() => step(1)} className={`${arrow} right-1 md:right-8`}><ArrowRight size={28} /></button>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ pack view */

function PackView({ pack, origin, onClose }: { pack: Pack; origin: HTMLElement; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLElement | null>(null);
  const closing = useRef(false);
  const [viewer, setViewer] = useState<number | null>(null);

  // Open: the pack grows out of its card.
  useLayoutEffect(() => {
    const el = root.current!;
    document.body.style.overflow = "hidden";
    let ctx: gsap.Context | undefined;
    if (!prefersReducedMotion()) {
      const r = origin.getBoundingClientRect();
      const g = origin.cloneNode(true) as HTMLElement; // a copy of the card that fades away as the pack opens
      Object.assign(g.style, { position: "fixed", top: `${r.top}px`, left: `${r.left}px`, width: `${r.width}px`, height: `${r.height}px`, margin: "0", zIndex: "45", pointerEvents: "none" });
      document.body.appendChild(g);
      ghost.current = g;
      ctx = gsap.context(() => {
        gsap
          .timeline()
          .fromTo(el, { clipPath: insetFrom(r) }, { clipPath: "inset(0px 0px 0px 0px)", duration: 1.2, ease: "expo.inOut", clearProps: "clipPath" }, 0)
          .to(g, { autoAlpha: 0, scale: 1.08, duration: 0.6, ease: "power2.out" }, 0.05)
          .from(el.querySelectorAll("[data-pv='bar']"), { y: -30, autoAlpha: 0, duration: 0.9, ease: "expo.out" }, 0.7)
          .from(el.querySelectorAll(".word"), { yPercent: 115, duration: 1.3, ease: "expo.out", stagger: 0.08 }, 0.55)
          .from(el.querySelectorAll("[data-pv='info']"), { y: 30, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.08 }, 0.75)
          .from(el.querySelectorAll("[data-pv='item']"), { y: 90, autoAlpha: 0, scale: 0.94, duration: 1.2, ease: "expo.out", stagger: 0.06 }, 0.85);
      }, el);
    }
    return () => {
      ctx?.revert();
      ghost.current?.remove();
      document.body.style.overflow = "";
    };
  }, []);

  // Close: shrinks back into the card.
  const requestClose = () => {
    if (closing.current) return;
    closing.current = true;
    if (prefersReducedMotion()) return onClose();
    const el = root.current!;
    gsap.set(el, { clipPath: "inset(0px 0px 0px 0px)" });
    gsap
      .timeline({ onComplete: onClose })
      .to(content.current, { autoAlpha: 0, y: -20, duration: 0.4, ease: "power2.in" }, 0)
      .to(el, { clipPath: insetFrom(origin.getBoundingClientRect()), duration: 1, ease: "expo.inOut" }, 0.15)
      .to(ghost.current, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power2.out" }, 0.6);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && viewer === null && requestClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewer]);

  const phone = pack.format === "phone";
  return (
    <div ref={root} role="dialog" aria-modal="true" aria-label={`${pack.title} wallpaper pack`} className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-ink text-white">
      <div ref={content}>
        <div data-pv="bar" className={`sticky top-0 z-10 flex items-center justify-between bg-ink/85 py-4 backdrop-blur-md ${WRAP}`}>
          <button autoFocus onClick={requestClose} className="flex items-center gap-3 text-sm tracking-wider uppercase transition-opacity hover:opacity-70">
            <ArrowLeft size={18} /> All packs
          </button>
          <div className="flex items-center gap-3">
            <Kofi href={pack.download || kofi.url} label="Buy on Ko-fi" className="bg-brand px-4 py-2 text-xs tracking-wider text-ink uppercase hover:bg-white" />
            <button onClick={requestClose} aria-label="Close pack" className="p-2 hover:opacity-70"><X size={24} /></button>
          </div>
        </div>

        <div className={`pt-10 pb-24 md:pt-16 ${WRAP}`}>
          <p data-pv="info" className="font-pixel text-lg tracking-widest text-brand uppercase">Wallpaper pack</p>
          <h2 className="mt-3 text-6xl leading-[0.9] uppercase md:text-8xl">
            <Words text={pack.title} variant="pixel" />
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
            <div data-pv="info" className="max-w-[56ch]">
              <p className="font-pixel text-lg text-ash">
                {pack.images.length} wallpapers • {kind(pack)}{pack.year ? ` • ${pack.year}` : ""}
              </p>
              <p className="mt-3 text-lg leading-relaxed text-white/80">{pack.description}</p>
              {pack.placeholder && <p className="mt-4 text-sm text-ash">Sample wallpapers. Replace them with your own in this pack’s folder.</p>}
            </div>
            <Kofi data-pv="info" data-magnetic href={pack.download || kofi.url} label="Buy this pack on Ko-fi" className="justify-self-start bg-brand px-6 py-3 text-sm tracking-wider text-ink uppercase hover:bg-white" />
          </div>

          <div className={`mt-12 grid gap-3 md:mt-16 md:gap-5 ${phone ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"}`}>
            {pack.images.map((src, i) => (
              <button key={src} data-pv="item" onClick={() => setViewer(i)} aria-label={`View wallpaper ${i + 1} of ${pack.images.length}`} className="group relative block overflow-hidden bg-coal text-left">
                <img src={src} alt="" loading="lazy" className={`block w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 ${phone ? "aspect-[9/19.5]" : "aspect-video"}`} />
                <span className="font-pixel absolute bottom-3 left-3 bg-ink px-2 py-0.5 text-base">{pad(i + 1)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {viewer !== null && <Viewer pack={pack} index={viewer} setIndex={setViewer} onClose={() => setViewer(null)} />}
    </div>
  );
}

/* ------------------------------------------------------------------ section */

export function Work() {
  const [open, setOpen] = useState<{ pack: Pack; origin: HTMLElement } | null>(null);
  return (
    <section id="work" className={`bg-ink py-20 md:py-28 ${WRAP}`}>
      <Title sub="Showcase" lead="Wallpaper" accent="packs">
        Every pack is a full set of wallpapers made to belong together. Open a pack to see everything inside.
      </Title>
      {packs.length ? (
        <div data-reveal="stagger" className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {packs.map((p) => <PackCard key={p.id} pack={p} onOpen={(pack, origin) => setOpen({ pack, origin })} />)}
        </div>
      ) : (
        <p className="text-ash">No packs yet. Add a folder with a pack.json and images to src/packs/.</p>
      )}
      {open && <PackView pack={open.pack} origin={open.origin} onClose={() => setOpen(null)} />}
    </section>
  );
}
