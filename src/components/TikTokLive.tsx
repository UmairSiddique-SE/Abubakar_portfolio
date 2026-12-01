import { useCallback, useEffect, useState } from "react";
import { HANDLE, SOCIALS } from "../data";
import { toast } from "../hooks";
import {
  ArrowUpRight,
  CheckIcon,
  CommentIcon,
  CopyIcon,
  HeartIcon,
  EyeIcon,
  PlayIcon,
  ShareIcon,
  TikTokIcon,
  VerifiedIcon,
} from "./Icons";

interface TikTokProfile {
  uniqueId: string;
  nickname: string;
  avatar: string;
  bio: string;
  verified: boolean;
  following: number;
  followers: number;
  likes: number;
  videos: number;
  profileUrl: string;
}

interface TikTokVideo {
  id: string;
  desc: string;
  cover: string;
  createTime: number;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  duration: number;
  url: string;
  embedUrl: string;
}

interface TikTokApiResponse {
  ok: boolean;
  source: "live" | "oembed" | "fallback";
  fetchedAt: string;
  profile: TikTokProfile;
  videos: TikTokVideo[];
}

const DEFAULT_PROFILE: TikTokProfile = {
  uniqueId: "funnyvelog607",
  nickname: "Abubakar Mahar",
  avatar: "/images/tiktok-avatar.jpg",
  bio: "funny 🤣😆 videos · Punjab, Pakistan",
  verified: false,
  following: 0,
  followers: 0,
  likes: 0,
  videos: 0,
  profileUrl: SOCIALS.tiktok,
};

const VIDEO_CACHE_KEY = "mahar-tiktok-video-feed-v1";
const VIDEO_CACHE_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function readCachedFeed(): TikTokApiResponse | null {
  try {
    const raw = localStorage.getItem(VIDEO_CACHE_KEY);
    if (!raw) return null;
    const cached = JSON.parse(raw) as { savedAt?: number; data?: TikTokApiResponse };
    if (
      !Number.isFinite(cached.savedAt) ||
      Date.now() - Number(cached.savedAt) > VIDEO_CACHE_MAX_AGE_MS ||
      !cached.data?.profile ||
      !Array.isArray(cached.data.videos)
    ) {
      localStorage.removeItem(VIDEO_CACHE_KEY);
      return null;
    }

    const videos = cached.data.videos.filter(
      (video) =>
        typeof video?.id === "string" &&
        /^\d{10,25}$/.test(video.id) &&
        typeof video.url === "string" &&
        video.url.startsWith("https://www.tiktok.com/")
    );
    return videos.length ? { ...cached.data, videos } : null;
  } catch {
    return null;
  }
}

function isTikTokApiResponse(value: unknown): value is TikTokApiResponse {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<TikTokApiResponse>;
  return Boolean(data.profile && typeof data.profile === "object" && Array.isArray(data.videos));
}

function formatDuration(sec: number): string {
  if (!sec || sec <= 0) return "";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatCount(n: number): string {
  if (!n || n <= 0) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}

export default function TikTokLive() {
  const [initialFeed] = useState(readCachedFeed);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(!initialFeed);
  const [refreshing, setRefreshing] = useState(false);
  const [source, setSource] = useState<TikTokApiResponse["source"]>(initialFeed?.source ?? "fallback");
  const [profile, setProfile] = useState<TikTokProfile>(initialFeed?.profile ?? DEFAULT_PROFILE);
  const [videos, setVideos] = useState<TikTokVideo[]>(initialFeed?.videos ?? []);
  const [showingSavedVideos, setShowingSavedVideos] = useState(Boolean(initialFeed?.videos.length));
  const [tab, setTab] = useState<"videos" | "embed">(
    initialFeed?.videos.length ? "videos" : "embed"
  );
  const [embedRefreshKey, setEmbedRefreshKey] = useState(0);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  const fetchTikTokData = useCallback(async (fresh = false, silent = false) => {
    if (fresh) setRefreshing(true);

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15_000);
    try {
      const res = await fetch(
        `${fresh ? "/api/tiktok?fresh=1" : "/api/tiktok"}${fresh ? "&" : "?"}_ts=${Date.now()}`,
        {
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        }
      );
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) return;

      const data: unknown = await res.json();
      if (!isTikTokApiResponse(data)) return;

      setProfile({
        ...DEFAULT_PROFILE,
        ...data.profile,
        avatar: data.profile.avatar || DEFAULT_PROFILE.avatar,
      });
      if (data.source) setSource(data.source);

      const validVideos = data.videos.filter(
        (video) =>
          typeof video?.id === "string" &&
          /^\d{10,25}$/.test(video.id) &&
          typeof video.url === "string" &&
          video.url.startsWith("https://www.tiktok.com/")
      );
      if (validVideos.length > 0) {
        setVideos(validVideos);
        setShowingSavedVideos(false);
        setPlayingVideoId(null);
        try {
          localStorage.setItem(
            VIDEO_CACHE_KEY,
            JSON.stringify({ savedAt: Date.now(), data: { ...data, videos: validVideos } })
          );
        } catch {
          // Storage may be disabled or full; live videos still work for this visit.
        }
        if (fresh) setEmbedRefreshKey((key) => key + 1);
        setTab("videos");
      } else {
        // TikTok can temporarily return an empty feed; don't erase the last good one.
        setShowingSavedVideos(true);
      }

      if (fresh && !silent) {
        toast(
          validVideos.length > 0 && data.source === "live"
            ? "TikTok profile & videos synced!"
            : "TikTok profile refreshed; showing saved videos if available."
        );
      }
    } catch {
      // Keep the last good feed visible when TikTok or the API is temporarily unavailable.
      setShowingSavedVideos(true);
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTikTokData(false);
    const interval = window.setInterval(() => {
      void fetchTikTokData(true, true);
    }, 10 * 60 * 1000);
    return () => window.clearInterval(interval);
  }, [fetchTikTokData]);

  // Inject dynamic VideoObject JSON-LD for Google Search when live videos load
  useEffect(() => {
    const id = "tiktok-videos-jsonld";
    const existing = document.getElementById(id);
    if (existing) existing.remove();
    if (videos.length === 0) return;

    const script = document.createElement("script");
    script.id = id;
    script.type = "application/ld+json";
    script.text = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: `${profile.nickname} (@${profile.uniqueId}) TikTok Videos`,
      itemListElement: videos.map((v, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "VideoObject",
          name: v.desc.slice(0, 110) || `${profile.nickname} TikTok Video`,
          description: v.desc || `Watch funny TikTok video by ${profile.nickname} (@${profile.uniqueId})`,
          thumbnailUrl: v.cover || "https://mahar-abubakar.vercel.app/images/abubakar-hero.jpg",
          uploadDate: v.createTime
            ? new Date(v.createTime * 1000).toISOString()
            : new Date().toISOString(),
          contentUrl: v.url,
          embedUrl: v.embedUrl,
          author: {
            "@type": "Person",
            name: profile.nickname,
            url: profile.profileUrl,
          },
          interactionStatistic: [
            {
              "@type": "InteractionCounter",
              interactionType: { "@type": "WatchAction" },
              userInteractionCount: v.views,
            },
            {
              "@type": "InteractionCounter",
              interactionType: { "@type": "LikeAction" },
              userInteractionCount: v.likes,
            },
            {
              "@type": "InteractionCounter",
              interactionType: { "@type": "CommentAction" },
              userInteractionCount: v.comments,
            },
          ],
        },
      })),
    });
    document.head.appendChild(script);
    return () => {
      script.remove();
    };
  }, [videos, profile]);

  // Render TikTok's official inline video embeds in the horizontal feed.
  useEffect(() => {
    if (tab !== "embed") return;
    const script = document.createElement("script");
    script.src = "https://www.tiktok.com/embed.js";
    script.async = true;
    script.onload = () => {
      const w = window as unknown as {
        tiktokEmbed?: { lib?: { render?: (els?: Element[]) => void } };
      };
      w.tiktokEmbed?.lib?.render?.();
    };
    document.body.appendChild(script);
    return () => {
      script.remove();
    };
  }, [tab, videos]);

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
            <TikTokIcon className="h-3.5 w-3.5" /> Official TikTok Profile & Auto-Play Videos
          </p>
          <h2 data-reveal className="mt-4 font-display text-4xl font-black tracking-tight text-cream sm:text-5xl">
            Asli profile, <span className="grad-text">original videos.</span>
          </h2>
          <p data-reveal className="mt-4 text-base leading-relaxed text-fog sm:text-lg">
            {profile.nickname} ({HANDLE}) ki original TikTok ID, DP, followers, following, likes aur latest funny videos directly official TikTok source se.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl gap-6 lg:grid-cols-[330px_minmax(0,1fr)]">
          {/* ——— VIP Original TikTok Profile Card ——— */}
          <aside data-reveal className="h-fit min-w-0 rounded-3xl border border-edge bg-panel/85 p-5 shadow-2xl sm:p-7">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/30 bg-mint/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" />
                {source === "live" ? "Live TikTok Sync" : "Official Profile"}
              </span>
              <button
                type="button"
                onClick={() => fetchTikTokData(true)}
                disabled={refreshing}
                className="rounded-lg border border-edge bg-ink/60 px-2.5 py-1 text-[11px] font-semibold text-fog transition-colors hover:border-ice/50 hover:text-ice disabled:opacity-50"
                title="Refresh live TikTok stats & videos"
              >
                {refreshing ? "Syncing..." : "↻ Sync"}
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <div className="relative shrink-0">
                <span className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-ice via-grape to-tik opacity-75 blur-[3px]" />
                <img
                  key={profile.avatar}
                  src={profile.avatar}
                  alt={`${profile.nickname} (@${profile.uniqueId}) TikTok DP`}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith("/images/tiktok-avatar.jpg")) {
                      img.src = "/images/tiktok-avatar.jpg";
                    } else if (!img.src.endsWith("/images/abubakar-hero.jpg")) {
                      img.src = "/images/abubakar-hero.jpg";
                    }
                  }}
                  className="relative h-20 w-20 rounded-2xl border-2 border-ink object-cover shadow-lg"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate font-display text-lg font-extrabold text-cream">
                    {profile.nickname}
                  </h3>
                  {profile.verified && <VerifiedIcon className="h-4 w-4 shrink-0" />}
                </div>
                <p className="mt-0.5 truncate font-mono text-xs text-ice">@{profile.uniqueId}</p>
                <p className="mt-1 text-xs text-fog">TikTok Star · Punjab, Pakistan</p>
              </div>
            </div>

            {profile.bio && (
              <p className="mt-4 rounded-2xl border border-edge/80 bg-ink/45 px-3.5 py-2.5 text-xs leading-relaxed text-fog">
                {profile.bio}
              </p>
            )}

            {/* Following / Followers / Likes / Videos Grid */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-edge bg-ink/55 p-3 text-center">
                <p className="font-display text-lg font-black text-cream">
                  {loading ? "..." : formatCount(profile.following)}
                </p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-fog">Following</p>
              </div>
              <div className="rounded-2xl border border-edge bg-ink/55 p-3 text-center">
                <p className="font-display text-lg font-black text-ice">
                  {loading ? "..." : formatCount(profile.followers)}
                </p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-fog">Followers</p>
              </div>
              <div className="rounded-2xl border border-edge bg-ink/55 p-3 text-center">
                <p className="font-display text-lg font-black text-tik">
                  {loading ? "..." : formatCount(profile.likes)}
                </p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-fog">Likes</p>
              </div>
              <div className="rounded-2xl border border-edge bg-ink/55 p-3 text-center">
                <p className="font-display text-lg font-black text-volt">
                  {loading ? "..." : formatCount(profile.videos || videos.length)}
                </p>
                <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-fog">Videos</p>
              </div>
            </div>

            <a
              href={profile.profileUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-tik py-3.5 font-display text-sm font-bold text-white shadow-[0_6px_24px_rgba(254,44,85,0.35)] transition-all hover:-translate-y-0.5"
            >
              <TikTokIcon className="h-4 w-4" /> Open TikTok Profile <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={copyHandle}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-edge bg-ink/60 py-3 text-[13px] font-bold text-fog transition-colors hover:border-ice/50 hover:text-ice"
            >
              {copied ? <CheckIcon className="h-4 w-4 text-mint" /> : <CopyIcon className="h-4 w-4" />}
              {copied ? "Copied!" : "Copy handle"}
            </button>
          </aside>

          {/* ——— Right Panel: Original TikTok Videos + Official Embed ——— */}
          <div data-reveal className="min-w-0 min-h-[560px] overflow-hidden rounded-3xl border border-edge bg-panel/75 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.35)] sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-edge pb-4">
              <div>
                <p className="font-display text-base font-bold text-cream">Original TikTok Feed ({videos.length} videos)</p>
                <p className="mt-0.5 text-xs text-fog">
                  Tap any original video to play it here · full creator feed
                </p>
                {showingSavedVideos && videos.length > 0 && (
                  <p role="status" className="mt-1 text-[11px] text-volt">
                    TikTok is temporarily unavailable; showing the last saved videos.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-edge bg-ink/70 p-1">
                <button
                  type="button"
                  onClick={() => setTab("videos")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    tab === "videos"
                      ? "bg-tik text-white shadow-sm"
                      : "text-fog hover:text-cream"
                  }`}
                >
                  Videos ({videos.length})
                </button>
                <button
                  type="button"
                  onClick={() => setTab("embed")}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    tab === "embed"
                      ? "bg-ice text-ink shadow-sm"
                      : "text-fog hover:text-cream"
                  }`}
                >
                  Official Embed
                </button>
              </div>
            </div>

            {tab === "videos" && videos.length > 0 ? (
              <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
                {videos.map((v, index) => (
                  <article
                    key={v.id}
                    className={`group flex shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-edge bg-ink/60 transition-all duration-300 hover:-translate-y-1 hover:border-ice/55 hover:shadow-[0_16px_38px_rgba(37,244,238,0.14)] ${index === 0 ? "w-[270px] sm:w-[290px]" : "w-[220px] sm:w-[240px]"}`}
                  >
                    <div className="relative aspect-[9/16] w-full overflow-hidden bg-coal">
                      {playingVideoId === v.id ? (
                        <iframe
                          key={v.id}
                          src={`https://www.tiktok.com/player/v1/${encodeURIComponent(v.id)}?autoplay=1&music_info=1&description=1`}
                          title={v.desc || `Abubakar Mahar TikTok video ${index + 1}`}
                          className="absolute inset-0 h-full w-full border-0 bg-black"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          loading="eager"
                          referrerPolicy="strict-origin-when-cross-origin"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => setPlayingVideoId(v.id)}
                          aria-label={`Play original TikTok video: ${v.desc}`}
                          className="group relative block h-full w-full text-left"
                        >
                          {v.cover ? (
                            <img
                              src={v.cover}
                              alt={v.desc || "Abubakar Mahar TikTok video"}
                              referrerPolicy="no-referrer"
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-coal via-panel to-ink">
                              <TikTokIcon className="h-12 w-12 text-fog/50" />
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                          <div className="absolute left-2.5 top-2.5 flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                            <EyeIcon className="h-3 w-3 text-ice" />
                            {formatCount(v.views)} views
                          </div>
                          {v.duration > 0 && (
                            <span className="absolute right-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[10px] font-semibold text-white/90 backdrop-blur-sm">
                              {formatDuration(v.duration)}
                            </span>
                          )}
                          <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/35 bg-tik/95 text-white shadow-[0_0_28px_rgba(254,44,85,0.55)] transition-all duration-300 group-hover:scale-110">
                            <PlayIcon className="ml-0.5 h-6 w-6" />
                          </span>
                          <p className="absolute bottom-3 left-3 right-3 line-clamp-2 text-xs font-semibold leading-snug text-white">
                            {v.desc}
                          </p>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 px-3 py-2.5 text-[11px] font-semibold text-fog">
                      <span className="inline-flex items-center gap-1 text-tik">
                        <HeartIcon className="h-3.5 w-3.5" filled />
                        {formatCount(v.likes)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-ice">
                        <CommentIcon className="h-3.5 w-3.5" />
                        {formatCount(v.comments)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-volt">
                        <ShareIcon className="h-3.5 w-3.5" />
                        {formatCount(v.shares)}
                      </span>
                      <a
                        href={v.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto rounded-md border border-edge px-2 py-0.5 text-[10px] font-bold text-cream hover:border-ice hover:text-ice"
                      >
                        TikTok ↗
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[470px] flex-col items-center justify-center overflow-x-auto">
                <blockquote
                  key={`${profile.uniqueId}-${embedRefreshKey}`}
                  className="tiktok-embed"
                  cite={profile.profileUrl}
                  data-unique-id={profile.uniqueId}
                  data-embed-type="creator"
                  style={{ maxWidth: "780px", minWidth: "288px", width: "100%", margin: "0 auto" }}
                >
                  <section className="flex flex-col items-center justify-center gap-4 px-4 py-10 text-center">
                    <div className="relative">
                      <span className="absolute -inset-1.5 rounded-full bg-gradient-to-br from-tik to-ice opacity-70 blur-sm" />
                      <img
                        src={profile.avatar}
                        alt={profile.nickname}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = "/images/abubakar-hero.jpg";
                        }}
                        className="relative h-24 w-24 rounded-full border-[3px] border-ink object-cover shadow-xl"
                      />
                    </div>
                    <div>
                      <p className="font-display text-xl font-extrabold text-cream">{profile.nickname}</p>
                      <a
                        href={`${profile.profileUrl}?refer=creator_embed`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 inline-block font-mono text-sm text-ice hover:underline"
                      >
                        @{profile.uniqueId}
                      </a>
                      <p className="mt-1 text-xs text-fog">{profile.bio}</p>
                    </div>
                    <p className="max-w-xs text-xs leading-relaxed text-fog">
                      {loading
                        ? "TikTok profile aur videos load ho rahi hain..."
                        : "Official TikTok creator feed. Desktop par video hover karne aur mobile par screen par aane par videos automatically play hoti hain. Video par tap/click karne se original TikTok open hota hai."}
                    </p>
                    <a
                      target="_blank"
                      rel="noreferrer"
                      href={profile.profileUrl}
                      className="mt-1 inline-flex items-center gap-2 rounded-xl bg-tik px-6 py-3 font-display text-sm font-bold text-white shadow-[0_6px_28px_rgba(254,44,85,0.45)] transition-transform hover:-translate-y-0.5"
                    >
                      <TikTokIcon className="h-4 w-4" /> Open @{profile.uniqueId} on TikTok
                    </a>
                  </section>
                </blockquote>
              </div>
            )}
          </div>
        </div>
      </div>

    </section>
  );
}
