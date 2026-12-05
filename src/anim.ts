import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth, eased scroll to a section. Wheel or touch input cancels it. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  gsap.to(window, { scrollTo: { y: el, autoKill: true }, duration: prefersReducedMotion() ? 0 : 1.4, ease: "power3.inOut" });
}

type Q = <T extends HTMLElement = HTMLElement>(selector: string) => T[];

/*
 * Page-wide animation. Components only add data attributes:
 *   data-reveal="words"    words slide up out of a mask (section titles)
 *   data-reveal="up"       fades and rises
 *   data-reveal="stagger"  children rise one after another as they enter the screen
 *   data-reveal="line"     line draws in from the left
 *   data-parallax="N"      drifts N% while scrolling past
 *   data-magnetic          button leans toward the cursor
 * Nothing is hidden by CSS: if animation is off or fails, everything simply shows.
 */
export function initPage(root: HTMLElement) {
  const q: Q = (sel) => gsap.utils.toArray(sel, root);
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    const cleanups: Array<() => void> = [];
    try {
      intro(q);
      scrollEffects(q);
      marquee(q, cleanups);
      magnetic(q, cleanups);
    } catch (err) {
      console.error("Animation failed, showing the static page.", err);
      ScrollTrigger.getAll().forEach((t) => t.kill());
      gsap.set(q("[data-reveal], [data-i], [data-portrait], [data-portrait] img, .word"), { clearProps: "all" });
    }
    return () => cleanups.forEach((fn) => fn());
  });

  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("load", refresh);
  document.fonts?.ready.then(refresh);
  return () => {
    window.removeEventListener("load", refresh);
    mm.revert();
  };
}

function intro(q: Q) {
  gsap
    .timeline({ defaults: { ease: "expo.out" } })
    .from(q("[data-i='nav']"), { y: -24, autoAlpha: 0, duration: 1, stagger: 0.06 }, 0.1)
    .from(q(".hero-title .word"), { yPercent: 115, duration: 1.3, stagger: 0.09 }, 0.2)
    .fromTo(q("[data-portrait]"), { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "expo.inOut", clearProps: "clipPath" }, 0)
    .from(q("[data-portrait] img"), { scale: 1.3, duration: 2.2 }, 0)
    .from(q("[data-i='info']"), { y: 28, autoAlpha: 0, duration: 1.1, stagger: 0.08 }, 0.5)
    .from(q("[data-i='cta']"), { y: 28, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.85)
    .from(q("[data-i='bar']"), { yPercent: 100, duration: 1.1 }, 0.9);
}

function scrollEffects(q: Q) {
  const once = (trigger: Element, start = "top 88%") => ({ trigger, start, once: true });

  q("[data-reveal='words']").forEach((el) =>
    gsap.from(el.querySelectorAll(".word"), { yPercent: 115, duration: 1.2, ease: "expo.out", stagger: 0.07, scrollTrigger: once(el) }),
  );
  q("[data-reveal='up']").forEach((el) =>
    gsap.from(el, { y: 48, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: once(el, "top 92%") }),
  );
  q("[data-reveal='line']").forEach((el) =>
    gsap.from(el, { scaleX: 0, transformOrigin: "left center", duration: 1.5, ease: "expo.out", scrollTrigger: once(el, "top 95%") }),
  );
  q("[data-reveal='stagger']").forEach((group) => {
    const items = Array.from(group.children) as HTMLElement[];
    gsap.set(items, { y: 64, autoAlpha: 0 });
    ScrollTrigger.batch(items, {
      start: "top 92%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1.1, ease: "power3.out", stagger: 0.12, overwrite: true }),
    });
  });

  q("[data-parallax]").forEach((el) => {
    const amount = Number(el.dataset.parallax) || 5;
    gsap.fromTo(el, { yPercent: -amount }, { yPercent: amount, ease: "none", scrollTrigger: { trigger: el.parentElement!, start: "top bottom", end: "bottom top", scrub: true } });
  });

  // Hero: portrait sinks slowly, headline lifts away.
  const hero = document.getElementById("home");
  if (hero) {
    const scrub = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
    gsap.to(q("[data-portrait='desktop'] img"), { yPercent: 12, ease: "none", scrollTrigger: scrub });
    gsap.to(q(".hero-title"), { y: -70, ease: "none", scrollTrigger: scrub });
  }
}

/** Endless text band. It speeds up while the page is being scrolled. */
function marquee(q: Q, cleanups: Array<() => void>) {
  const track = q("[data-marquee-track]")[0];
  if (!track) return;
  const loop = gsap.to(track, { xPercent: -50, ease: "none", duration: 32, repeat: -1 });
  let boost = 1;
  const st = ScrollTrigger.create({ start: 0, end: "max", onUpdate: (self) => (boost = 1 + Math.min(Math.abs(self.getVelocity()) / 220, 9)) });
  const tick = () => {
    boost += (1 - boost) * 0.08;
    loop.timeScale(boost);
  };
  gsap.ticker.add(tick);
  cleanups.push(() => {
    gsap.ticker.remove(tick);
    st.kill();
  });
}

/** Buttons lean toward the pointer (mouse only). */
function magnetic(q: Q, cleanups: Array<() => void>) {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  q("[data-magnetic]").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" });
    const move = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.3);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.3);
    };
    const leave = () => {
      xTo(0);
      yTo(0);
    };
    el.addEventListener("mousemove", move);
    el.addEventListener("mouseleave", leave);
    cleanups.push(() => {
      el.removeEventListener("mousemove", move);
      el.removeEventListener("mouseleave", leave);
    });
  });
}
