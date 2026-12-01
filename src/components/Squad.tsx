import { useEffect, useRef, useState } from "react";
import { SQUAD, type Member } from "../data";
import { useScrollLock } from "../hooks";
import {
  ArrowUpRight,
  CameraIcon,
  CheckIcon,
  ChevronLeft,
  ChevronRight,
  ClapperIcon,
  CrownIcon,
  FlameIcon,
  LaughIcon,
  SparkIcon,
  TikTokIcon,
  UsersIcon,
  XIcon,
} from "./Icons";

const ICONS = {
  crown: CrownIcon,
  laugh: LaughIcon,
  flame: FlameIcon,
  camera: CameraIcon,
  users: UsersIcon,
};

function MemberDrawer({
  index,
  onClose,
  onStep,
}: {
  index: number | null;
  onClose: () => void;
  onStep: (d: 1 | -1) => void;
}) {
  const open = index !== null;
  const lastRef = useRef(0);
  if (index !== null) lastRef.current = index;
  const m = SQUAD[index ?? lastRef.current];
  const Icon = ICONS[m.icon];
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useScrollLock(open);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onStep(-1);
      if (e.key === "ArrowRight") onStep(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose, onStep]);

  return (
    <div className={`fixed inset-0 z-[110] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <button
        type="button"
        aria-label="Close profile drawer"
        onClick={onClose}
        className={`absolute inset-0 cursor-default bg-black/65 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "opacity-0"
        }`}
        tabIndex={open ? 0 : -1}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${m.name} profile`}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-edge bg-panel shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center gap-2 border-b border-edge px-5 py-4">
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-xl border border-edge text-fog transition-colors hover:border-gold hover:text-gold"
          >
            <XIcon className="h-4 w-4" />
          </button>
          <span className="ml-1 font-mono text-xs text-fog">
            {(index ?? lastRef.current) + 1} / {SQUAD.length}
          </span>
          <span className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => onStep(-1)}
              aria-label="Previous member"
              className="grid h-9 w-9 place-items-center rounded-xl border border-edge text-fog transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              aria-label="Next member"
              className="grid h-9 w-9 place-items-center rounded-xl border border-edge text-fog transition-colors hover:border-gold hover:text-gold"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </span>
        </div>

        <div key={m.slug} className="flex-1 overflow-y-auto p-5 sm:p-6">
          <div className="overflow-hidden rounded-2xl border border-edge bg-coal">
            <img
              src={m.photo}
              alt={`${m.name} — ${m.role}`}
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {m.leader && (
              <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-gold">
                <CrownIcon className="h-3 w-3" /> Captain
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-edge bg-ink/40 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-fog">
              <ClapperIcon className="h-3 w-3 text-gold" /> {m.day} drop
            </span>
          </div>

          <h3 className="mt-3 font-display text-3xl font-bold text-cream">{m.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-gold">
            <Icon className="h-4 w-4" /> {m.role}
          </p>
          <p className="mt-3 border-l-2 border-gold/60 pl-3 font-display text-lg italic leading-relaxed text-fog">
            “{m.quote}”
          </p>
          <p className="mt-4 text-sm leading-relaxed text-cream/90">{m.bio}</p>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-fog">Focus Tools</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {m.tools.map((t) => (
              <span
                key={t}
                className="inline-flex items-center gap-1.5 rounded-lg border border-edge bg-ink/40 px-3 py-1.5 text-xs font-semibold text-cream/85"
              >
                <CheckIcon className="h-3 w-3 text-gold" /> {t}
              </span>
            ))}
          </div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.22em] text-fog">Skills</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {m.skills.map((s) => (
              <span key={s} className="rounded-md bg-coal px-2.5 py-1 text-[11px] font-semibold text-fog">
                {s}
              </span>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href={`/creators/${m.profileSlug}/`}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/10 py-3 text-xs font-bold text-gold transition-colors hover:bg-gold hover:text-[#09090d]"
            >
              Open Full Creator Page <ArrowUpRight className="h-4 w-4" />
            </a>
            {m.tiktokUrl ? (
              <a
                href={m.tiktokUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-tik py-3 text-xs font-bold text-white transition-opacity hover:opacity-95"
              >
                <TikTokIcon className="h-4 w-4" /> Follow {m.handle} on TikTok
              </a>
            ) : (
              <a
                href="#collab"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-edge bg-ink/40 py-3 text-xs font-bold text-cream hover:border-gold"
              >
                Collaborate with {m.name} <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}

export default function Squad() {
  const leader = SQUAD.find((m) => m.leader)!;
  const members = SQUAD.filter((m) => !m.leader);
  const LeaderIcon = ICONS[leader.icon];
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const openMember = (m: Member) => setOpenIdx(SQUAD.indexOf(m));
  const step = (d: 1 | -1) =>
    setOpenIdx((i) => (i === null ? i : (i + d + SQUAD.length) % SQUAD.length));

  return (
    <section id="squad" className="relative border-t border-edge bg-coal/30 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p data-reveal className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.25em] text-gold">
            <UsersIcon className="h-4 w-4" /> Complete Mahar Squad
          </p>
          <h2 data-reveal className="mt-3 font-display text-4xl font-bold tracking-tight text-cream sm:text-5xl">
            Meet the <span className="italic grad-text">Mahar Squad</span>
          </h2>
          <p data-reveal className="mt-3 text-base text-fog">
            Five creators from Punjab, Pakistan — comedy, direction, editing, and brand collaborations under one roof.
          </p>
        </div>

        {/* Captain Feature Card */}
        <div data-reveal className="mt-12 overflow-hidden rounded-3xl border border-gold/40 bg-panel shadow-lg">
          <div className="grid sm:grid-cols-[260px_1fr]">
            <button
              type="button"
              onClick={() => openMember(leader)}
              aria-label="Open Abubakar Mahar quick profile"
              className="group relative overflow-hidden bg-coal text-left"
            >
              <img
                src={leader.photo}
                alt={leader.name}
                loading="lazy"
                className="aspect-square h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
            <div className="flex flex-col justify-center p-6 sm:p-8">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                <LeaderIcon className="h-3.5 w-3.5" /> Captain of the Squad
              </span>
              <h3 className="mt-3 font-display text-3xl font-bold text-cream">{leader.name}</h3>
              <p className="mt-1 text-sm font-semibold text-gold">{leader.role}</p>
              <p className="mt-3 max-w-xl font-display text-lg italic leading-relaxed text-fog">
                “{leader.quote}”
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                {leader.skills.map((s) => (
                  <span key={s} className="rounded-md border border-edge bg-ink/40 px-2.5 py-1 text-[11px] font-semibold text-fog">
                    {s}
                  </span>
                ))}
                <div className="ml-auto flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openMember(leader)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-edge bg-ink/40 px-3.5 py-2 text-xs font-bold text-cream transition-colors hover:border-gold hover:text-gold"
                  >
                    <SparkIcon className="h-3.5 w-3.5 text-gold" /> Quick View
                  </button>
                  <a
                    href={`/creators/${leader.profileSlug}/`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gold px-3.5 py-2 text-xs font-bold text-[#09090d]"
                  >
                    Full Profile <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Squad Members Grid */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {members.map((m) => {
            const Icon = ICONS[m.icon];
            return (
              <article
                key={m.slug}
                data-reveal
                className="group flex flex-col overflow-hidden rounded-3xl border border-edge bg-panel p-4 shadow-md transition-all duration-300 hover:-translate-y-1 hover:border-gold/50"
              >
                <button
                  type="button"
                  onClick={() => openMember(m)}
                  aria-label={`Open ${m.name} quick profile`}
                  className="relative overflow-hidden rounded-2xl bg-coal text-left"
                >
                  <img
                    src={m.photo}
                    alt={`${m.name} — ${m.role}`}
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {m.handle && (
                    <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                      {m.handle}
                    </span>
                  )}
                </button>

                <div className="flex flex-1 flex-col justify-between px-1 pb-1 pt-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-2xl font-bold text-cream">{m.name}</h3>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-edge text-gold">
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-bold uppercase tracking-wider text-gold">
                      {m.role}
                    </p>
                    <p className="mt-2.5 text-xs italic leading-relaxed text-fog">“{m.quote}”</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-edge/80 pt-3">
                    <a
                      href={`/creators/${m.profileSlug}/`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-cream hover:text-gold"
                    >
                      Creator Profile <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                    {m.tiktokUrl ? (
                      <a
                        href={m.tiktokUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-tik hover:underline"
                      >
                        <TikTokIcon className="h-3.5 w-3.5" /> TikTok
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openMember(m)}
                        className="text-xs font-semibold text-fog hover:text-gold"
                      >
                        Details
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <MemberDrawer index={openIdx} onClose={() => setOpenIdx(null)} onStep={step} />
    </section>
  );
}
