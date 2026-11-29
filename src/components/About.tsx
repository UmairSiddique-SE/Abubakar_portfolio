import { HANDLE, SOCIALS } from "../data";
import { ArrowUpRight, SparkIcon, TikTokIcon } from "./Icons";

export default function About() {
  return (
    <section id="about" className="border-t border-edge bg-coal/40 py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8">
        <div data-reveal>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-ice">
            <SparkIcon className="h-4 w-4" /> About
          </p>
          <h2 className="mt-3 font-display text-4xl font-black tracking-tight text-cream sm:text-5xl">
            Mahar <span className="grad-text">Abubakar</span>
          </h2>
          <p className="mt-3 font-mono text-sm text-fog">{HANDLE}</p>
        </div>

        <div data-reveal className="rounded-3xl border border-edge bg-panel/60 p-6 sm:p-8">
          <p className="text-base leading-relaxed text-fog sm:text-lg">
            Mahar Abubakar is a TikTok creator from Punjab, Pakistan. This website is the official place to explore his public TikTok content, meet the Mahar Squad and contact the team for collaborations.
          </p>
          <a
            href={SOCIALS.tiktok}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tik px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5"
          >
            <TikTokIcon className="h-4 w-4" /> Follow on TikTok <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
