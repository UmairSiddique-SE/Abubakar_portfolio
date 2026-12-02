import { useEffect, useState } from "react";
import { SQUAD } from "../data";
import { formatCount } from "../utils/validation";
import { ArrowUpRight, TikTokIcon, VerifiedIcon } from "./Icons";

type CreatorVideo = { id: string; desc: string; views: number; url: string; embedUrl: string };
type CreatorFeed = {
  profile?: {
    nickname?: string; avatar?: string; bio?: string; verified?: boolean;
    following?: number; followers?: number; likes?: number; videos?: number;
  };
  videos?: CreatorVideo[];
  source?: "live" | "oembed" | "fallback";
};

const fallbackImages: Record<string, string> = {
  abubakar: "/images/tiktok-avatar.jpg",
};

export default function SquadTikTokProfiles() {
  const members = SQUAD.filter((member) => !member.leader);
  const [feeds, setFeeds] = useState<Record<string, CreatorFeed>>({});
  const [loading, setLoading] = useState(true);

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

  return (
    <section className="mt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-gold">Mahar Squad creators</p>
          <h3 className="mt-1 font-display text-2xl font-bold text-cream sm:text-3xl">Meet the Squad on TikTok</h3>
          <p className="mt-1 text-xs text-fog">Har creator ka apna profile aur usi ki original videos</p>
        </div>
        <span className="rounded-full border border-edge bg-panel px-3 py-1.5 text-[10px] font-semibold text-fog">Swipe / Scroll</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {members.map((member) => {
          const feed = feeds[member.slug];
          const profile = feed?.profile;
          const videos = feed?.videos ?? [];
          const handle = member.handle;
          return (
            <article key={member.slug} className="overflow-hidden rounded-3xl border border-edge bg-panel shadow-xl">
              <div className="flex items-center gap-3 border-b border-edge p-4 sm:p-5">
                <img
                  src={profile?.avatar || member.photo || fallbackImages[member.slug]}
                  alt={member.name}
                  className="h-16 w-16 shrink-0 rounded-2xl border border-edge object-cover"
                  loading="lazy"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="truncate font-display text-lg font-bold text-cream">{profile?.nickname || member.name}</h4>
                    {profile?.verified && <VerifiedIcon className="h-4 w-4 shrink-0" />}
                  </div>
                  <p className="truncate font-mono text-xs text-gold">{handle || "TikTok ID not provided"}</p>
                  <p className="mt-1 line-clamp-1 text-xs text-fog">{profile?.bio || member.role}</p>
                </div>
                {handle && (
                  <a href={member.tiktokUrl} target="_blank" rel="noreferrer" aria-label={`Open ${member.name} TikTok`} className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-tik px-3 py-2 text-[10px] font-bold text-white">
                    <TikTokIcon className="h-4 w-4" /> Open <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>

              {handle ? (
                <>
                  <div className="grid grid-cols-4 gap-1.5 p-3 sm:p-4">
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
                        <p className="mt-0.5 text-[8px] font-bold uppercase tracking-wider text-fog sm:text-[9px]">{label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-edge bg-ink/60 px-3 py-3">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-cream">Original videos</p>
                      <span className="text-[9px] text-fog">Swipe horizontally</span>
                    </div>
                    {videos.length > 0 ? (
                      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:auto] [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-500 [&::-webkit-scrollbar-track]:bg-neutral-800">
                        {videos.slice(0, 8).map((video, index) => {
                          const src = video.embedUrl || `https://www.tiktok.com/player/v1/${video.id}`;
                          return (
                            <div key={video.id} className="w-[190px] min-w-[190px] shrink-0 snap-start overflow-hidden rounded-2xl border border-edge bg-panel sm:w-[210px] sm:min-w-[210px]">
                              <div className="aspect-[9/16] bg-black">
                                <iframe
                                  src={`${src}?music_info=1&description=1&controls=1`}
                                  title={`${member.name} TikTok video ${index + 1}`}
                                  className="h-full w-full border-0"
                                  loading="lazy"
                                  allow="autoplay; encrypted-media; fullscreen; picture-in-picture; web-share"
                                  allowFullScreen
                                  referrerPolicy="strict-origin-when-cross-origin"
                                />
                              </div>
                              <div className="p-2.5">
                                <p className="line-clamp-2 min-h-8 text-[10px] text-fog">{video.desc || "Original TikTok video"}</p>
                                <div className="mt-2 flex items-center justify-between gap-2">
                                  <span className="text-[9px] text-fog">{video.views > 0 ? `${formatCount(video.views)} views` : "Original video"}</span>
                                  <a href={video.url || `https://www.tiktok.com/@${handle.replace(/^@/, "")}/video/${video.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[9px] font-bold text-tik">TikTok <ArrowUpRight className="h-3 w-3" /></a>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-edge px-4 py-6 text-center">
                        <p className="text-xs font-semibold text-cream">{loading ? "Profile aur videos load ho rahi hain…" : "Videos abhi TikTok se fetch nahi ho sakin"}</p>
                        <a href={member.tiktokUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-tik">TikTok profile par dekhein <ArrowUpRight className="h-3 w-3" /></a>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="border-t border-edge px-5 py-6">
                  <p className="text-sm font-semibold text-cream">TikTok profile connect karne ke liye ID darkar hai.</p>
                  <p className="mt-1 text-xs text-fog">Is member ka verified TikTok username abhi project mein maujood nahi, is liye hum ghalat profile ya videos show nahi kar rahe.</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
