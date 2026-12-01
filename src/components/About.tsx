import { HANDLE } from "../data";
import { SparkIcon } from "./Icons";

export default function About() {
  return (
    <section id="about" className="border-t border-edge py-20 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:px-8">
        <div data-reveal>
          <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
            <SparkIcon className="h-4 w-4" /> About the Creator
          </p>
          <h2 className="mt-3 font-display text-4xl font-bold tracking-tight text-cream sm:text-5xl">
            Mahar <span className="italic grad-text">Abubakar</span>
          </h2>
          <p className="mt-3 font-mono text-sm text-fog">{HANDLE} · Punjab, Pakistan</p>
        </div>

        <div data-reveal className="space-y-4 rounded-3xl border border-edge bg-panel p-7 shadow-md sm:p-9">
          <p className="text-base leading-relaxed text-cream/90 sm:text-lg">
            Abubakar Mahar (<span className="font-mono text-gold">{HANDLE}</span>) is a Pakistani TikTok star and comedy creator from Punjab, Pakistan. Known for his funny videos, desi comedy skits, and energetic vlogs, he leads the Mahar Squad alongside his creative team.
          </p>
          <p className="text-sm leading-relaxed text-fog">
            This official platform brings together his live TikTok profile, squad video feed, individual creator profiles, and direct brand collaboration contact in one verified place.
          </p>
          <div className="flex flex-wrap gap-2 pt-2">
            {["TikTok Creator", "Funny Videos", "Desi Comedy", "Punjab, Pakistan", "Mahar Squad"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-edge bg-ink/40 px-3.5 py-1 text-[11px] font-semibold text-fog"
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
