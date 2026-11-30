import { useEffect, useRef } from "react";
import { SOCIALS } from "../data";
import { TikTokIcon, ArrowUpRight } from "./Icons";

const MAIN_HANDLE = "funnyvelog607";
const MAIN_URL = "https://www.tiktok.com/@funnyvelog607";
const MAIN_NAME = "Mahar Abubakar";

function TikTokCreatorEmbed() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.innerHTML = "";

    // Create the official TikTok creator embed blockquote
    const blockquote = document.createElement("blockquote");
    blockquote.className = "tiktok-embed";
    blockquote.setAttribute("cite", MAIN_URL);
    blockquote.setAttribute("data-unique-id", MAIN_HANDLE);
    blockquote.setAttribute("data-embed-type", "creator");
    Object.assign(blockquote.style, {
      maxWidth: "100%",
      minWidth: "288px",
      width: "100%",
      margin: "0 auto",
    });

    // Fallback shown before embed.js fires
    const section = document.createElement("section");
    section.style.cssText =
      "display:flex;flex-direction:column;align-items:center;gap:14px;padding:40px 16px;text-align:center;";
    section.innerHTML = `
      <p style="font-size:16px;font-weight:600;opacity:0.75;">Loading @${MAIN_HANDLE} videos…</p>
      <a href="${MAIN_URL}" target="_blank" rel="noreferrer"
         style="display:inline-flex;align-items:center;gap:8px;background:#fe2c55;color:#fff;
                padding:10px 22px;border-radius:12px;text-decoration:none;font-size:13px;font-weight:700;">
        ♪ Open @${MAIN_HANDLE} on TikTok ↗
      </a>
    `;
    blockquote.appendChild(section);
    container.appendChild(blockquote);

    // Remove any old embed.js and reinject fresh
    document.querySelectorAll('script[src*="tiktok.com/embed.js"]').forEach((s) => s.remove());
    const script = document.createElement("script");
    script.src = "https://www.tiktok.com/embed.js";
    script.async = true;
    script.onload = () => {
      const w = window as unknown as {
        tiktokEmbed?: { lib?: { render?: (els?: Element[]) => void } };
      };
      setTimeout(() => w.tiktokEmbed?.lib?.render?.([blockquote]), 250);
    };
    document.body.appendChild(script);

    return () => { script.remove(); };
  }, []);

  return (
    <div
      ref={containerRef}
      className="min-h-[500px] w-full overflow-x-auto"
      aria-label="Mahar Abubakar official TikTok creator embed"
    />
  );
}

export default function TikTokLive() {
  return (
    <section id="live" className="relative border-t border-edge bg-coal/35 py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
            <TikTokIcon className="h-3.5 w-3.5" /> Official TikTok Feed
          </p>
          <h2 className="mt-4 font-display text-4xl font-bold tracking-tight text-cream sm:text-5xl">
            Mahar Abubakar&apos;s{" "}
            <span className="italic grad-text">Original Videos</span>
          </h2>
          <p className="mt-3 text-base leading-relaxed text-fog">
            Watch all of{" "}
            <a
              href={MAIN_URL}
              target="_blank"
              rel="noreferrer"
              className="font-mono text-gold hover:underline"
            >
              @{MAIN_HANDLE}
            </a>
            's latest funny videos directly below.
          </p>
        </div>

        {/* Official Creator Embed */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-edge bg-panel p-4 shadow-lg sm:p-6">
          <TikTokCreatorEmbed />
        </div>

        {/* Open on TikTok CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <a
            href={MAIN_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-tik px-6 py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-90"
          >
            <TikTokIcon className="h-4 w-4" />
            Open @{MAIN_HANDLE} on TikTok
            <ArrowUpRight className="h-4 w-4" />
          </a>
          <a
            href={SOCIALS.tiktok}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-gold/50 bg-gold/10 px-6 py-3 text-sm font-bold text-gold transition-colors hover:bg-gold/20"
          >
            Follow {MAIN_NAME}
          </a>
        </div>
      </div>
    </section>
  );
}
