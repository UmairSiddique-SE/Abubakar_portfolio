import { useEffect, useState } from "react";
import { SQUAD } from "../data";
import { formatCount } from "../utils/validation";
import { ArrowUpRight, TikTokIcon, VerifiedIcon } from "./Icons";

type CreatorFeed = {
  profile?: {
    nickname?: string; avatar?: string; bio?: string; verified?: boolean;
    following?: number; followers?: number; likes?: number; videos?: number;
  };
};

const fallbackImages: Record<string, string> = {
  abubakar: "/images/tiktok-avatar.jpg",
};

export default function SquadTikTokProfiles() {
  const members = SQUAD.filter((member) => !member.leader);
  const [feeds, setFeeds] = useState<Record<string, CreatorFeed>>({});
  const [loading, setLoading] = useState(true);
  const [openProfiles, setOpenProfiles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    const linked = members.filter((member) => member.handle);

    Promise.all(linked.map(async (member) => {
      const handle = member.handle!.replace(/^@/, "");
      try {
        const response = await fetch(`/api/tiktok?handle=${encodeURIComponent(handle)}&_ts=${Date.now()}`, {
          cache: "no-store",
          headers: { Accept: "application/json" },
        });
        if (!response.ok) return [member.slug, {}] as const;
        const payload = await response.json() as CreatorFeed;
        return [member.slug, payload] as const;
      } catch {
        return [member.slug, {}] as const;
      }
    })).then((entries) => {
      if (active) setFeeds(Object.fromEntries(entries));
    }).finally(() => {
      if (active) setLoading(false);
    });

    return () => { active = false; };
  }, []);

  const toggleProfile = (slug: string) => {
    setOpenProfiles((current) => ({ ...current, [slug]: !current[slug] }));
  };

  return (
    <section className="mt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Mahar Squad creators</p>
          <h3 className="mt-1 font-display text-2xl font-bold text-cream sm:text-3xl">Meet the Squad on TikTok</h3>
          <p className="mt-1 text-xs text-fog">Har creator ka apna TikTok profile</p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {members.map((member) => {
          const feed = feeds[member.slug];
          const profile = feed?.profile;
          const handle = member.handle;
          const isOpen = Boolean(openProfiles[member.slug]);

          return (
            <article key={member.slug} className="overflow-hidden rounded-3xl border border-edge bg-panel shadow-xl">
              <button
                type="button"
                onClick={() => toggleProfile(member.slug)}
                aria-expanded={isOpen}
                className="block w-full border-b border-edge p-4 text-left transition hover:bg-white/[0.03] sm:p-5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={profile?.avatar || member.photo || fallbackImages[member.slug]}
                    alt={member.name}
                    className="h-16 w-16 shrink-0 rounded-2xl border border-edge object-cover"
                    loading="lazy"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="truncate font-display text-lg font-bold text-cream">
                        {profile?.nickname || member.name}
                      </h4>
                      {profile?.verified && <VerifiedIcon className="h-4 w-4 shrink-0" />}
                    </div>
                    <p className="truncate font-mono text-xs text-gold">
                      {handle || "TikTok ID not provided"}
                    </p>
                    <p className="mt-1 line-clamp-1 text-xs text-fog">
                      {profile?.bio || member.role}
                    </p>
                  </div>

                  <span className="shrink-0 rounded-xl border border-edge bg-ink/60 px-3 py-2 text-[9px] font-bold text-fog">
                    {isOpen ? "Close" : "View Profile"}
                  </span>
                </div>
              </button>

              {isOpen && handle && (
                <div className="grid grid-cols-4 gap-1.5 border-b border-edge p-3 sm:p-4">
                  {[
                    ["Following", profile?.following],
                    ["Followers", profile?.followers],
                    ["Likes", profile?.likes],
                    ["Videos", profile?.videos],
                  ].map(([label, value]) => (
                    <div key={String(label)} className="rounded-xl border border-edge bg-ink/50 px-1.5 py-2 text-center">
                      <p className="font-display text-sm font-bold text-cream sm:text-base">
                        {value === undefined ? (loading ? "…" : "—") : formatCount(Number(value))}
                      </p>
                      <p className="mt-0.5 text-[8px] font-bold uppercase tracking-wider text-fog sm:text-[9px]">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {isOpen && handle && (
                <div className="border-t border-edge bg-ink/40 p-4">
                  <a
                    href={member.tiktokUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-tik px-4 py-2.5 text-[10px] font-bold text-white"
                  >
                    <TikTokIcon className="h-4 w-4" />
                    Open TikTok Profile
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                </div>
              )}

              {!isOpen && (
                <div className="px-4 py-3 text-center text-[9px] font-semibold text-fog">
                  Profile par click karein — stats andar show honge
                </div>
              )}

              {isOpen && !handle && (
                <div className="border-t border-edge px-5 py-6">
                  <p className="text-sm font-semibold text-cream">TikTok profile connect karne ke liye ID darkar hai.</p>
                  <p className="mt-1 text-xs text-fog">
                    Is member ka verified TikTok username abhi project mein maujood nahi, is liye hum ghalat profile show nahi kar rahe.
                  </p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
