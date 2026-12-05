import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, Menu, X } from "lucide-react";
import { gsap } from "gsap";
import portrait from "./assets/portrait.webp";
import { initPage, prefersReducedMotion, scrollToId } from "./anim";
import { bio, process, profile, services } from "./content";
import { Work } from "./Showcase";
import { Kofi, Logo, Title, WRAP, Words, go } from "./ui";

const NAV = ["About", "Work", "Services", "Process", "Contact"];
const fullName = `${profile.firstName} ${profile.lastName}`;
const label = "font-pixel mb-2 text-base tracking-widest uppercase";

function Header() {
  const [open, setOpen] = useState(false);
  const overlay = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useLayoutEffect(() => {
    const el = overlay.current!;
    const ctx = gsap.context(() => {
      tl.current = gsap
        .timeline({ paused: true })
        .to(el, { autoAlpha: 1, duration: 0.5, ease: "power2.out" })
        .fromTo(el.querySelectorAll("[data-menu-item]"), { y: 56, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, ease: "expo.out", stagger: 0.07 }, 0.1);
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const t = tl.current;
    document.body.style.overflow = open ? "hidden" : "";
    if (t) {
      if (prefersReducedMotion()) t.progress(open ? 1 : 0);
      else if (open) t.timeScale(1).play();
      else t.timeScale(1.5).reverse();
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <nav className="relative z-20 flex items-center justify-between py-6">
        <a data-i="nav" href="#home" onClick={go("home")} aria-label="Back to top"><Logo /></a>
        <div className="hidden gap-8 text-sm font-medium tracking-wide uppercase md:flex">
          {NAV.map((n) => (
            <a key={n} data-i="nav" href={`#${n.toLowerCase()}`} onClick={go(n.toLowerCase())} className="transition-opacity hover:opacity-70">{n}</a>
          ))}
          <Kofi data-i="nav" label="Ko-fi" className="-my-2 bg-ink px-4 py-2 text-white hover:bg-coal" />
        </div>
        <button data-i="nav" className="p-2 hover:opacity-70 md:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={24} /></button>
      </nav>

      <div ref={overlay} aria-hidden={!open} className="invisible fixed inset-0 z-50 flex flex-col bg-black/95 text-white opacity-0 backdrop-blur-md">
        <div className="flex items-center justify-between px-6 py-6">
          <span className="text-brand"><Logo /></span>
          <button className="p-2 hover:opacity-70" onClick={() => setOpen(false)} aria-label="Close menu"><X size={24} /></button>
        </div>
        <div className="flex flex-1 flex-col items-center justify-center gap-8">
          {NAV.map((n) => (
            <a
              key={n}
              data-menu-item
              href={`#${n.toLowerCase()}`}
              onClick={(e) => {
                e.preventDefault();
                document.body.style.overflow = "";
                setOpen(false);
                scrollToId(n.toLowerCase());
              }}
              className="text-2xl tracking-widest uppercase transition-colors hover:text-brand"
            >
              {n}
            </a>
          ))}
          <Kofi data-menu-item className="mt-2 bg-brand px-6 py-3 text-sm tracking-wider text-ink uppercase hover:bg-white" />
        </div>
      </div>
    </>
  );
}

function Hero() {
  return (
    <section id="home" className="relative flex min-h-[100svh] flex-col overflow-hidden bg-brand text-ink">
      <div className={`flex flex-1 flex-col ${WRAP}`}>
        <Header />

        <div className="relative z-10 mt-2 grid grid-cols-2 gap-x-4 gap-y-6 lg:mt-4 lg:max-w-[440px] lg:gap-x-8">
          <h2 data-i="info" className="text-lg leading-tight tracking-wide uppercase md:text-xl">
            {profile.firstName}
            <br />
            <span className="font-pixel text-2xl md:text-3xl">{profile.lastName}</span>
          </h2>
          <h2 data-i="info" className="text-right text-lg leading-tight tracking-wide uppercase md:text-xl lg:text-left">
            Freelance
            <br />
            <span className="font-pixel text-2xl md:text-3xl">Designer</span>
          </h2>
          <div data-i="info" className="hidden md:block">
            <p className={label}>What I Do</p>
            <p className="max-w-[220px] text-sm leading-relaxed">I design wallpaper packs and brand identities that feel meaningful, thoughtful and visually compelling</p>
          </div>
          <div data-i="info" className="hidden md:block md:text-right lg:text-left">
            <p className={label}>Services</p>
            <ul className="space-y-0.5 text-sm leading-relaxed">
              {services.map((s) => <li key={s.name}>{s.name}</li>)}
            </ul>
          </div>
        </div>

        <div className="hidden flex-1 lg:block" />

        <div className="relative z-10 mt-8 pb-6 lg:mt-5">
          <h1 className="hero-title text-[2.1rem] leading-[0.95] tracking-wide uppercase sm:text-5xl lg:text-[3.25rem] xl:text-[4.25rem]">
            <span className="block"><Words text="I design" /></span>
            <span className="block"><Words text="Wallpapers" variant="pixel" /></span>
            <span className="block"><Words text="& brand" /></span>
            <span className="block"><Words text="Identities" variant="pixel" /></span>
          </h1>
          <div className="mt-5 flex flex-wrap gap-3">
            <a data-i="cta" data-magnetic href="#work" onClick={go("work")} className="flex items-center gap-3 bg-ink px-6 py-3 text-sm tracking-wider text-white uppercase transition-colors hover:bg-coal">
              View wallpaper packs <ArrowDown size={14} />
            </a>
            <a data-i="cta" data-magnetic href="#contact" onClick={go("contact")} className="border border-ink px-6 py-3 text-sm tracking-wider uppercase transition-colors hover:bg-ink hover:text-white">
              Start a project
            </a>
          </div>
        </div>

        <div data-portrait="mobile" className="-mx-5 mt-auto flex justify-end sm:-mx-6 md:-mx-10 lg:hidden">
          <img src={portrait} alt={`Portrait of ${fullName}`} className="block aspect-[1324/1254] w-full max-w-[600px] max-md:mx-auto" />
        </div>
      </div>

      <div data-portrait="desktop" className="pointer-events-none absolute right-0 bottom-[52px] hidden aspect-[1324/1254] h-[calc(88%-52px)] max-w-[55vw] select-none lg:block xl:max-w-[58vw]">
        <img src={portrait} alt={`Portrait of ${fullName}`} className="h-full w-full object-contain object-right-bottom" />
      </div>

      <div data-i="bar" className={`relative z-10 flex min-h-[52px] flex-col justify-center gap-1 bg-ink py-3 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between ${WRAP}`}>
        <p>
          Open to wallpaper commissions and brand projects.{" "}
          <a href="#contact" onClick={go("contact")} className="text-brand transition-opacity hover:opacity-70">Get in touch</a>
        </p>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>Wallpaper packs • Brand design</span>
          <Kofi label="Support me on Ko-fi" className="text-brand hover:opacity-70" />
        </p>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className={`bg-mist py-20 text-ink md:py-28 ${WRAP}`}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
        <div>
          <Title sub="About" lead="Design that" accent="connects" />
          <ul data-reveal="stagger" className="grid grid-cols-2 border-t border-ink/20">
            {["How it looks", "How it works", "How it feels", "How it connects"].map((t) => (
              <li key={t} className="font-pixel border-b border-ink/20 py-3 text-xl">{t}</li>
            ))}
          </ul>
        </div>
        <div data-reveal="stagger" className="max-w-[62ch] space-y-6 text-lg leading-relaxed md:text-xl">
          {bio.map((p) => <p key={p.slice(0, 12)}>{p}</p>)}
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className={`bg-coal py-20 md:py-28 ${WRAP}`}>
      <Title sub="Services" lead="What I" accent="do" />
      <ul className="border-t border-white/15">
        {services.map((s) => (
          <li key={s.name} className="relative grid gap-3 py-8 md:grid-cols-[1.1fr_1.2fr_0.8fr] md:gap-8">
            <span data-reveal="line" className="absolute bottom-0 left-0 h-px w-full bg-white/15" />
            <h3 data-reveal="up" className="text-2xl uppercase md:text-3xl">{s.name}</h3>
            <p data-reveal="up" className="max-w-[48ch] leading-relaxed text-white/80">{s.text}</p>
            <ul data-reveal="up" className="font-pixel text-lg leading-snug text-ash">
              {s.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Process() {
  return (
    <section id="process" className={`bg-mist py-20 text-ink md:py-28 ${WRAP}`}>
      <Title sub="Process" lead="How I" accent="work" />
      <ol data-reveal="stagger" className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {process.map((p, i) => (
          <li key={p.name} className="border-t-2 border-ink pt-4">
            <span className="font-pixel text-4xl text-brand">0{i + 1}</span>
            <h3 className="mt-6 mb-2 text-xl uppercase">{p.name}</h3>
            <p className="leading-relaxed text-ink/75">{p.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Marquee() {
  const words = ["Wallpaper Design", "Brand Design"];
  return (
    <div aria-hidden="true" className="overflow-hidden bg-ink py-6 text-white">
      <div data-marquee-track className="flex w-max items-center">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="font-pixel flex items-center text-4xl uppercase md:text-6xl">
                {words[i % 2]}
                <span className="mx-6 inline-block size-3 bg-brand md:mx-10" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = () => navigator.clipboard?.writeText(profile.email).then(() => setCopied(true), () => {});
  return (
    <footer id="contact" className={`bg-brand pt-20 pb-6 text-ink md:pt-28 ${WRAP}`}>
      <Title sub="Contact" lead="Let’s make it" accent="together" accentVariant="pixel">
        Have a wallpaper pack or a brand in mind? I work independently with clients and teams.
      </Title>
      <div data-reveal="stagger" className="flex flex-wrap items-center gap-3">
        {profile.email ? (
          <>
            <a data-magnetic href={`mailto:${profile.email}`} className="bg-ink px-6 py-3 text-white select-all">{profile.email}</a>
            <button data-magnetic onClick={copy} className="border border-ink px-6 py-3">{copied ? "Copied" : "Copy email"}</button>
          </>
        ) : (
          <span className="border border-dashed border-ink px-6 py-3">Email address to be added</span>
        )}
        <Kofi data-magnetic label="Support me on Ko-fi" className="bg-ink px-6 py-3 text-white hover:bg-coal" />
        {profile.links.map((l) => (
          <a key={l.url} data-magnetic href={l.url} target="_blank" rel="noreferrer" className="border border-ink px-6 py-3 transition-colors hover:bg-ink hover:text-white">{l.label}</a>
        ))}
      </div>
      <div className="relative mt-20 flex flex-wrap justify-between gap-3 pt-5 text-sm">
        <span data-reveal="line" className="absolute top-0 left-0 h-px w-full bg-ink/30" />
        <p>© {new Date().getFullYear()} {fullName}</p>
        <a href="#home" onClick={go("home")} className="hover:opacity-70">Back to top</a>
      </div>
    </footer>
  );
}

export default function App() {
  const main = useRef<HTMLElement>(null);
  useLayoutEffect(() => initPage(main.current!), []);
  return (
    <main ref={main}>
      <Hero />
      <About />
      <Work />
      <Services />
      <Process />
      <Marquee />
      <Contact />
    </main>
  );
}
