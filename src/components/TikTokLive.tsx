import { useEffect, useState } from "react";
import { HANDLE, SOCIALS } from "../data";
import { toast } from "../hooks";
import { ArrowUpRight, CheckIcon, CopyIcon, TikTokIcon } from "./Icons";

export default function TikTokLive() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const existing = document.querySelector('script[src="https://www.tiktok.com/embed.js"]');
    if (existing) existing.remove();
    const script = document.createElement("script");
    script.src = "https://www.tiktok.com/embed.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, []);

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText(HANDLE);
      setCopied(true);
      toast("TikTok handle copied!");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast(HANDLE);
    }
  };

  return (
    <section id="live" className="relative overflow-hidden border-t border-edge py-20 sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute -left-40 top-16 h-[420px] w-[420px] rounded-full bg-ice/10 blur-[130px]" />
      <div className="pointer-events-none absolute -right-40 bottom-10 h-[420px] w-[420px] rounded-full bg-tik/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p data-reveal className="inline-flex items-center gap-2 rounded-full border border-tik/35 bg-tik/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-tik">
            <TikTokIcon className="h-3.5 w-3.5" /> Official TikTok
          </p>
          <h2 data-reveal className="mt-4 font-display text-4xl font-black tracking-tight text-cream sm:text-5xl">
            Asli content, <span className="grad-text">official source se.</span>
          </h2>
          <p data-reveal className="mt-4 text-base leading-relaxed text-fog sm:text-lg">
            Latest public profile aur videos TikTok ke official embed se load hoti hain.
            Yahan koi made-up views, likes ya follower counts nahi dikhaye jate.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-5xl gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <aside data-reveal className="h-fit rounded-3xl border border-edge bg-panel/80 p-6 shadow-xl sm:p-7">
            <div className="flex items-center gap-4">
              <img
                src="/images/abubakar-hero.jpg"
                alt="Mahar Abubakar"
                loading="lazy"
                className="h-20 w-20 rounded-2xl border border-edge object-cover shadow-lg"
              />
              <div className="min-w-0">
                <h3 className="font-display text-lg font-extrabold text-cream">Mahar Abubakar</h3>
                <p className="mt-1 truncate font-mono text-xs text-ice">{HANDLE}</p>
                <p className="mt-1 text-xs text-fog">TikTok Creator · Pakistan</p>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-edge bg-ink/50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-fog">Profile status</p>
              <p className="mt-2 text-sm font-semibold text-cream">Connected to the public TikTok profile</p>
              <p className="mt-1 text-xs leading-relaxed text-fog">TikTok controls the embedded feed and its displayed information.</p>
            </div>

            <a
              href={SOCIALS.tiktok}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-tik py-3.5 font-display text-sm font-bold text-white shadow-[0_6px_24px_rgba(254,44,85,0.3)] transition-all hover:-translate-y-0.5"
            >
              <TikTokIcon className="h-4 w-4" /> Open TikTok Profile <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              onClick={copyHandle}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-edge bg-ink/60 py-3 text-[13px] font-bold text-fog transition-colors hover:border-ice/50 hover:text-ice"
            >
              {copied ? <CheckIcon className="h-4 w-4 text-mint" /> : <CopyIcon className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy handle"}
            </button>
          </aside>

          <div data-reveal className="min-h-[560px] overflow-hidden rounded-3xl border border-edge bg-panel/70 p-3 shadow-[0_24px_80px_rgba(0,0,0,0.35)] sm:p-5">
            <div className="mb-3 flex items-center justify-between gap-3 border-b border-edge px-2 pb-3">
              <div>
                <p className="font-display text-sm font-bold text-cream">Creator feed</p>
                <p className="mt-1 text-xs text-fog">Public posts from {HANDLE}</p>
              </div>
              <span className="rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-mint">TikTok embed</span>
            </div>
            <div className="flex min-h-[490px] justify-center overflow-x-auto">
              <blockquote
                className="tiktok-embed"
                cite={SOCIALS.tiktok}
                data-unique-id="funnyvelog607"
                data-embed-type="creator"
                style={{ maxWidth: "780px", minWidth: "288px", width: "100%", margin: "0 auto" }}
              >
                <section className="flex flex-col items-center justify-center gap-4 py-10 text-center px-4">
                  <div className="relative">
                    <span className="absolute -inset-1.5 rounded-full bg-gradient-to-br from-tik to-ice opacity-70 blur-sm" />
                    <img
                      src="/images/abubakar-hero.jpg"
                      alt="Mahar Abubakar"
                      className="relative h-24 w-24 rounded-full border-[3px] border-ink object-cover shadow-xl"
                    />
                  </div>
                  <div>
                    <p className="font-display text-xl font-extrabold text-cream">Mahar Abubakar</p>
                    <p className="text-sm font-mono text-ice mt-0.5">{HANDLE}</p>
                    <p className="text-xs text-fog mt-1">funny 🤣😆 videos · Punjab, Pakistan</p>
                  </div>
                  <div className="grid grid-cols-3 gap-3 w-full max-w-xs mt-1">
                    {[
                      { n: PROFILE.followers, l: "Followers" },
                      { n: PROFILE.likes, l: "Likes" },
                      { n: PROFILE.videos, l: "Videos" },
                    ].map((s) => (
                      <div key={s.l} className="rounded-xl border border-edge bg-ink/60 px-2 py-2.5 text-center">
                        <div className="font-display text-lg font-extrabold text-cream">{s.n}</div>
                        <div className="text-[9px] font-bold uppercase tracking-widest text-fog">{s.l}</div>
                      </div>
                    ))}
                  </div>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={SOCIALS.tiktok}
                    className="mt-1 inline-flex items-center gap-2 rounded-xl bg-tik px-6 py-3 font-display text-sm font-bold text-white shadow-[0_6px_28px_rgba(254,44,85,0.45)] hover:-translate-y-0.5 transition-transform"
                  >
                    <TikTokIcon className="h-4 w-4" /> Open {HANDLE} on TikTok
                  </a>
                </section>
              </blockquote>
            </div>
            <p className="px-2 pb-2 text-center text-[11px] text-fog/70">
              Agar feed load na ho, TikTok par profile directly open karein.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
