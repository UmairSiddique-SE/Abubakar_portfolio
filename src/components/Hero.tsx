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

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 pb-14 pt-8 sm:px-6 sm:pt-12 lg:grid-cols-[1.22fr_0.78fr] lg:gap-12 lg:px-8 lg:pb-24 lg:pt-16">
        {/* Left — Editorial Introduction */}
        <div className="relative z-10 min-w-0 text-center lg:text-left">
          <div data-reveal className="mb-4 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-gold sm:px-4 sm:tracking-[0.2em]">
              <span className="h-1.5 w-1.5 rounded-full bg-gold animate-pulse-dot" /> Official Creator Platform
            </span>
            <a
              href={SOCIALS.tiktok}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-edge bg-panel px-3.5 py-1.5 font-mono text-xs font-semibold text-fog transition-colors hover:border-gold/50 hover:text-gold sm:px-4"
            >
              {HANDLE}
            </a>
          </div>

          <p
            data-reveal
            lang="ur"
            dir="rtl"
            className="font-urdu py-1 text-[clamp(1.9rem,5.2vw,2.75rem)] leading-[2.25] text-gold"
          >
            مہر ابوبکر
          </p>

          <h1
            data-reveal
            className="mt-1 whitespace-nowrap font-display text-[clamp(2.1rem,8.8vw,4.5rem)] font-bold leading-[1.06] tracking-tight text-cream lg:text-[clamp(3rem,4.9vw,4.3rem)] xl:text-[4.85rem]"
          >
            Mahar <span className="italic font-semibold grad-text">Abubakar</span>
          </h1>

          <p
            data-reveal
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-fog sm:mt-6 sm:text-lg lg:mx-0"
          >
            Pakistani TikTok star &amp; comedy creator from Punjab, Pakistan. Watch original funny videos, explore the complete{" "}
            <strong className="font-semibold text-cream">Mahar Squad</strong>, and connect for brand collaborations.
          </p>

          <div
            data-reveal
            className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-3.5 lg:justify-start"
          >
            <a
              href={SOCIALS.tiktok}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-tik px-5 py-3 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:opacity-95 sm:px-6 sm:py-3.5"
            >
              <TikTokIcon className="h-4 w-4" />
              Follow on TikTok
            </a>
            <a
              href="#live"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-gold/50 bg-panel px-5 py-3 text-sm font-bold text-cream transition-all hover:-translate-y-0.5 hover:border-gold hover:text-gold sm:px-6 sm:py-3.5"
            >
              <PlayIcon className="h-4 w-4 text-gold" />
              Explore Videos
            </a>
            <a
              href="#squad"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-edge bg-panel/60 px-5 py-3 text-sm font-semibold text-fog transition-colors hover:border-gold/40 hover:text-cream sm:py-3.5"
            >
              <UsersIcon className="h-4 w-4" />
              Mahar Squad
            </a>
          </div>

          <div
            data-reveal
            className="mt-9 flex items-center justify-center gap-4 border-t border-edge/80 pt-6 sm:mt-10 sm:pt-7 lg:justify-start"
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
        <div data-reveal className="profile-float relative z-10 mx-auto w-full max-w-[320px] sm:max-w-[360px] lg:max-w-[390px]">
          <div className="profile-frame relative rounded-[2rem] border border-gold/35 bg-panel p-2.5 shadow-[0_24px_70px_rgba(0,0,0,0.28)]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-coal">
              <picture>
                <source srcSet="/images/abubakar-hero.webp" type="image/webp" />
                <img
                  src="/images/abubakar-hero.jpg"
                  alt="Mahar Abubakar (@funnyvelog607) — Pakistani TikTok Star"
                  loading="eager"
                  fetchPriority="high"
                  decoding="sync"
                  width={440}
                  height={550}
                  className="h-full w-full object-cover object-center transition-transform duration-1000 ease-out hover:scale-[1.045]"
                />
              </picture>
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
