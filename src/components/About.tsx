import { HANDLE } from "../data";
import { SparkIcon } from "./Icons";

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

        <div data-reveal className="rounded-3xl border border-edge bg-panel/60 p-6 sm:p-8 space-y-4">
          <p className="text-base leading-relaxed text-fog sm:text-lg">
            Mahar Abubakar (<span className="font-mono text-ice">{HANDLE}</span>) is a Pakistani TikTok star and comedy creator from Punjab, Pakistan. Known for his funny videos, desi comedy skits, and energetic vlogs, he leads the Mahar Squad alongside his creative team.
          </p>
          <p className="text-sm leading-relaxed text-fog/85">
            This official website brings together his live TikTok profile, original funny TikTok videos, Mahar Squad profiles, and direct brand collaboration contact in one place.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {["TikTok Star", "Funny Videos", "Desi Comedy", "Punjab, Pakistan", "Mahar Squad"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-edge bg-ink/60 px-3 py-1 text-[11px] font-semibold text-fog"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
