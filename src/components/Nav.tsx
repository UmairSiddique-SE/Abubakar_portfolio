import { useEffect, useState } from "react";
import { SOCIALS, WHATSAPP_URL } from "../data";
import { useScrollLock, useTheme } from "../hooks";
import { MenuIcon, MoonIcon, SunIcon, TikTokIcon, XIcon } from "./Icons";

const LINKS = [
  { id: "home", label: "Home" },
  { id: "live", label: "Videos" },
  { id: "about", label: "About" },
  { id: "squad", label: "Squad" },
  { id: "card", label: "Create Card" },
  { id: "faq", label: "FAQ" },
  { id: "collab", label: "Collab" },
];

export default function Nav() {
  const { theme, toggle } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("home");
  const [open, setOpen] = useState(false);
  useScrollLock(open);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, y / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = LINKS.map((l) => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    if (sections.length === 0 || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-edge bg-ink/90 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.18)]"
          : "bg-transparent"
      }`}
    >
      {/* scroll progress */}
      <div
        className="absolute left-0 top-0 h-[2px] grad-brand transition-[width] duration-150"
        style={{ width: `${progress * 100}%` }}
      />
      <nav aria-label="Primary" className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <a href="#home" className="group flex min-w-0 items-center gap-2.5 sm:gap-3" onClick={() => setOpen(false)}>
          <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border-2 border-gold/60 bg-panel shadow-sm transition-transform duration-300 group-hover:scale-105">
            <picture>
              <source srcSet="/images/abubakar-hero.webp" type="image/webp" />
              <img
                src="/images/abubakar-hero.jpg"
                alt="Mahar Abubakar"
                className="h-full w-full object-cover object-center"
                loading="eager"
                fetchPriority="high"
              />
            </picture>
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-display text-base font-bold tracking-wide text-cream sm:text-lg">
              Mahar Abubakar
            </span>
            <span className="block truncate text-[9px] font-semibold uppercase tracking-[0.2em] text-fog sm:text-[10px] sm:tracking-[0.26em]">
              Official Creator Hub
            </span>
          </span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className={`relative rounded-lg px-3.5 py-2 text-[13px] font-semibold tracking-wide transition-colors ${
                  active === l.id ? "text-cream" : "text-fog hover:text-cream"
                }`}
              >
                {l.label}
                <span
                  className={`absolute inset-x-3.5 -bottom-0.5 h-[1.5px] rounded-full bg-gold transition-all duration-300 ${
                    active === l.id ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
                  }`}
                />
              </a>
            </li>
          ))}
          <li>
            <a
              href="/creators/"
              className="rounded-lg px-3.5 py-2 text-[13px] font-semibold tracking-wide text-fog transition-colors hover:text-gold"
            >
              Profiles
            </a>
          </li>
        </ul>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to Luxury Light theme" : "Switch to Midnight Dark theme"}
            aria-pressed={theme === "light"}
            title={theme === "dark" ? "Luxury Light Theme" : "Midnight Dark Theme"}
            className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-xl border border-edge bg-panel text-fog transition-colors hover:border-gold/60 hover:text-gold"
          >
            <SunIcon
              className={`absolute h-4.5 w-4.5 transition-all duration-300 ${
                theme === "light" ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"
              }`}
            />
            <MoonIcon
              className={`absolute h-4.5 w-4.5 transition-all duration-300 ${
                theme === "dark" ? "rotate-0 scale-100 opacity-100" : "rotate-90 scale-50 opacity-0"
              }`}
            />
          </button>

          <a
            href={SOCIALS.tiktok}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-tik px-4 py-2.5 text-[13px] font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-95"
          >
            <TikTokIcon className="h-4 w-4" />
            Follow
          </a>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-edge bg-panel text-cream lg:hidden"
          >
            {open ? <XIcon /> : <MenuIcon />}
          </button>
        </div>
      </nav>

      {/* mobile menu */}
      <div
        className={`overflow-hidden border-b border-edge bg-ink/95 backdrop-blur-2xl transition-[max-height,opacity] duration-300 lg:hidden ${
          open ? "max-h-[85vh] opacity-100 overflow-y-auto" : "max-h-0 border-b-0 opacity-0"
        }`}
      >
        <ul className="grid grid-cols-2 gap-2 px-4 py-3">
          {LINKS.map((l, i) => (
            <li key={l.id} className={i === LINKS.length - 1 && LINKS.length % 2 === 1 ? "col-span-2" : ""}>
              <a
                href={`#${l.id}`}
                onClick={() => setOpen(false)}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-[13px] font-semibold transition-colors ${
                  active === l.id
                    ? "border-gold/50 bg-panel text-cream"
                    : "border-edge/70 bg-panel/60 text-fog hover:text-cream"
                }`}
              >
                <span className="truncate">{l.label}</span>
                <span className="font-mono text-[10px] text-fog/60">0{i + 1}</span>
              </a>
            </li>
          ))}
          <li className="col-span-2">
            <a
              href="/creators/"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between rounded-xl border border-edge/70 bg-panel/60 px-3.5 py-3 text-[13px] font-semibold text-gold"
            >
              <span>All Creator Profiles</span>
              <span aria-hidden="true">→</span>
            </a>
          </li>
        </ul>
        <div className="flex items-center justify-between border-t border-edge/80 px-5 py-3">
          <a
            href={SOCIALS.tiktok}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-tik"
          >
            <TikTokIcon className="h-3.5 w-3.5" /> @funnyvelog607
          </a>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-fog transition-colors hover:text-gold"
          >
            WhatsApp Contact
          </a>
        </div>
      </div>
    </header>
  );
}
