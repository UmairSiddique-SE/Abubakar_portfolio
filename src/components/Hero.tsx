import { HANDLE, SOCIALS, SQUAD } from "../data";
import { PlayIcon, TikTokIcon, UsersIcon } from "./Icons";

export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden pt-[74px]">
      {/* Subtle classical ambient lighting */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -top-32 left-1/4 h-[440px] w-[440px] rounded-full bg-gold/8 blur-[140px] animate-blob" />
        <div className="absolute bottom-0 right-1/5 h-[420px] w-[420px] rounded-full bg-tik/7 blur-[140px] animate-blob-slow" />
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:px-8 lg:pb-24 lg:pt-16">
        {/* Left — Editorial Introduction */}
        <div className="relative z-10 text-center lg:text-left">
          <div data-reveal className="mb-5 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse-dot" /> Official Creator Platform
            </span>
            <a
              href={SOCIALS.tiktok}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-edge bg-panel px-4 py-1.5 font-mono text-xs font-semibold text-fog transition-colors hover:border-gold/50 hover:text-gold"
            >
              {HANDLE}
            </a>
          </div>

          <p data-reveal className="font-urdu text-4xl leading-loose text-gold/90 sm:text-5xl" dir="rtl">
            مہر ابوبکر
          </p>

          <h1
            data-reveal
            className="mt-1 font-display text-[clamp(3.6rem,10vw,6.5rem)] font-bold leading-[0.96] tracking-tight text-cream"
          >
            Mahar{" "}
            <span className="block italic font-semibold grad-text">Abubakar</span>
          </h1>

          <p
            data-reveal
            className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-fog sm:text-lg lg:mx-0"
          >
            Pakistani TikTok star &amp; comedy creator from Punjab, Pakistan. Watch original funny videos, explore the complete{" "}
            <strong className="font-semibold text-cream">Mahar Squad</strong>, and connect for brand collaborations.
          </p>

          <div
            data-reveal
            className="mt-8 flex flex-wrap items-center justify-center gap-3.5 lg:justify-start"
          >
            <a
              href={SOCIALS.tiktok}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2.5 rounded-xl bg-tik px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:opacity-95"
            >
              <TikTokIcon className="h-4 w-4" />
              Follow on TikTok
            </a>
            <a
              href="#live"
              className="inline-flex items-center gap-2.5 rounded-xl border border-gold/50 bg-panel px-6 py-3.5 text-sm font-bold text-cream transition-all hover:-translate-y-0.5 hover:border-gold hover:text-gold"
            >
              <PlayIcon className="h-4 w-4 text-gold" />
              Explore Videos
            </a>
            <a
              href="#squad"
              className="inline-flex items-center gap-2 rounded-xl border border-edge bg-panel/60 px-5 py-3.5 text-sm font-semibold text-fog transition-colors hover:border-gold/40 hover:text-cream"
            >
              <UsersIcon className="h-4 w-4" />
              Mahar Squad
            </a>
          </div>

          <div
            data-reveal
            className="mt-10 flex items-center justify-center gap-4 border-t border-edge/80 pt-7 lg:justify-start"
          >
            <div className="flex -space-x-3">
              {SQUAD.map((m) => (
                <img
                  key={m.slug}
                  src={m.photo}
                  alt={m.name}
                  loading="eager"
                  className="h-10 w-10 rounded-full border-2 border-ink object-cover shadow-sm"
                />
              ))}
            </div>
            <p className="text-left text-sm text-fog">
              <span className="font-bold text-cream">Mahar Squad</span> · 5 Creators
              <span className="block text-xs text-fog/80">Punjab, Pakistan · Comedy &amp; Vlogs</span>
            </p>
          </div>
        </div>

        {/* Right — Classical Editorial Portrait Frame */}
        <div data-reveal className="profile-float relative z-10 mx-auto w-full max-w-[360px] sm:max-w-[400px]">
          <div className="profile-frame relative rounded-[2rem] border border-gold/35 bg-panel p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.28)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-coal">
              <img
                src="/images/abubakar-hero.jpg"
                alt="Mahar Abubakar (@funnyvelog607) — Pakistani TikTok Star"
                loading="eager"
                className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out hover:scale-[1.045]"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#09090d]/90 via-[#09090d]/45 to-transparent" />

              <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d4af5a]">
                    Captain · Mahar Squad
                  </p>
                  <p className="font-display text-2xl font-bold text-[#f5f0e8]">
                    Mahar Abubakar
                  </p>
                  <p className="font-mono text-xs text-[#f5f0e8]/80">{HANDLE}</p>
                </div>
                <a
                  href="/creators/mahar-abubakar/"
                  className="shrink-0 rounded-lg border border-white/20 bg-black/55 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:border-[#d4af5a] hover:text-[#d4af5a]"
                >
                  Profile →
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
