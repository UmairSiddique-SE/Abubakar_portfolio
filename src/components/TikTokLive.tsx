import { useCallback, useEffect, useRef, useState } from "react";
import { HANDLE, SOCIALS } from "../data";
import { toast } from "../hooks";
import { formatCount } from "../utils/validation";
import {
  ArrowUpRight,
  CheckIcon,
  CopyIcon,
  TikTokIcon,
  VerifiedIcon,
} from "./Icons";

type EmbedStatus = "loading" | "ready" | "fallback";

const SCRIPT_ID = "tiktok-embed-js";
const CREATOR_ID = "funnyvelog607";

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
  creatorHandle: string;
  creatorName: string;
  desc: string;
  cover: string;
  views: number;
  likes: number;
  duration: number;
  url: string;
  embedUrl: string;
  createTime?: number;
}

interface TikTokApiResponse {
  ok: boolean;
  source: "live" | "oembed" | "fallback";
  fetchedAt: string;
  profile: TikTokProfile;
  videos?: TikTokVideo[];
}

const DEFAULT_PROFILE: TikTokProfile = {
  uniqueId: CREATOR_ID,
  nickname: "Mahar Abubakar",
  avatar: "/images/tiktok-avatar.jpg",
  bio: "funny 🤣😆 videos · Punjab, Pakistan",
  verified: false,
  following: 0,
  followers: 0,
  likes: 0,
  videos: 0,
  profileUrl: SOCIALS.tiktok,
};

function isTikTokApiResponse(value: unknown): value is TikTokApiResponse {
  if (!value || typeof value !== "object") return false;
  const data = value as Partial<TikTokApiResponse>;
  return Boolean(data.profile && typeof data.profile === "object");
}

export default function TikTokLive() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<EmbedStatus>("loading");
  const [copied, setCopied] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [source, setSource] = useState<TikTokApiResponse["source"]>("fallback");
  const [profile, setProfile] = useState<TikTokProfile>(DEFAULT_PROFILE);
  const [videos, setVideos] = useState<TikTokVideo[]>([]);

  const attachWatcher = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return () => {};

    if (wrap.querySelector("iframe")) {
      setStatus("ready");
      return () => {};
    }

    setStatus("loading");
    const io = new MutationObserver(() => {
      if (wrap.querySelector("iframe")) {
        setStatus("ready");
        io.disconnect();
        clearTimeout(timer);
      }
    });
    io.observe(wrap, { childList: true, subtree: true });
    const timer = window.setTimeout(() => {
      io.disconnect();
      setStatus((s) => (s === "loading" ? "fallback" : s));
    }, 9000);

    return () => {
      io.disconnect();
      clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const detach = attachWatcher();
    const w = window as unknown as {
      tiktokEmbed?: { lib?: { render?: (els?: Element[]) => void } };
    };
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.async = true;
      script.src = "https://www.tiktok.com/embed.js";
      document.body.appendChild(script);
    } else if (w.tiktokEmbed?.lib?.render) {
      w.tiktokEmbed.lib.render();
    }
    return detach;
  }, [attachWatcher]);

  const fetchTikTokProfile = useCallback(async (fresh = false) => {
    if (fresh) setRefreshing(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12_000);
    try {
      const qs = new URLSearchParams({ handle: CREATOR_ID });
      if (fresh) qs.set("fresh", "1");
      qs.set("_ts", String(Date.now()));
      const res = await fetch(`/api/tiktok?${qs.toString()}`, {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      const contentType = res.headers.get("content-type") || "";
      if (!res.ok || !contentType.includes("application/json")) return;

      const data: unknown = await res.json();
      if (!isTikTokApiResponse(data)) return;

      setProfile({
        ...DEFAULT_PROFILE,
        ...data.profile,
        avatar: data.profile.avatar || DEFAULT_PROFILE.avatar,
      });
      const liveVideos = Array.isArray(data.videos) ? data.videos : [];
      setVideos(liveVideos);
      if (liveVideos.length > 0) setStatus("ready");
      if (data.source) setSource(data.source);
      if (fresh) {
        toast("TikTok profile refreshed!");
      }
    } catch {
      // Keep fallback profile — live embed continues independently
    } finally {
      window.clearTimeout(timeout);
      setLoadingProfile(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchTikTokProfile(false);
  }, [fetchTikTokProfile]);

  useEffect(() => {
    const schemaId = "tiktok-video-schema";
    document.getElementById(schemaId)?.remove();
    if (videos.length === 0) return;

    const itemListElement = videos.slice(0, 9).map((video, index) => ({
      "@type": "VideoObject",
      "@id": video.url + "#video",
      name: video.desc || "Mahar Abubakar (@funnyvelog607) TikTok video",
      description: video.desc || "Original TikTok video by Mahar Abubakar (@funnyvelog607).",
      thumbnailUrl: video.cover ? [video.cover] : undefined,
      uploadDate: (video.createTime ?? 0) > 0 ? new Date((video.createTime ?? 0) * 1000).toISOString() : undefined,
      embedUrl: video.embedUrl || `https://www.tiktok.com/player/v1/${video.id}`,
      url: video.url,
      isFamilyFriendly: true,
      publisher: {
        "@type": "Person",
        name: "Mahar Abubakar",
        url: "https://mahar-abubakar.vercel.app/",
      },
      position: index + 1,
    }));

    const script = document.createElement("script");
    script.id = schemaId;
    script.type = "application/ld+json";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "Original TikTok Videos by Mahar Abubakar",
      itemListElement,
    });
    document.head.appendChild(script);

    return () => document.getElementById(schemaId)?.remove();
  }, [videos]);


  const retryEmbed = () => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (wrap.querySelector("blockquote")) {
      document.getElementById(SCRIPT_ID)?.remove();
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.async = true;
      script.src = `https://www.tiktok.com/embed.js?r=${Date.now()}`;
      document.body.appendChild(script);
    }
    attachWatcher();
  };

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText(HANDLE);
      setCopied(true);
      toast("Handle copied — TikTok pe search karo!");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast(HANDLE);
    }
  };

  return (
    <section id="live" className="relative overflow-hidden border-t border-edge bg-coal/35 py-20 sm:py-24">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p
            data-reveal
            className="inline-flex items-center gap-2 rounded-full border border-tik/35 bg-tik/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.25em] text-tik"
          >
            <span className="h-2 w-2 rounded-full bg-tik animate-pulse-dot" /> Live from TikTok
          </p>
          <h2 data-reveal className="mt-4 font-display text-4xl font-bold tracking-tight text-cream sm:text-5xl">
            Live Profile &amp; <span className="italic grad-text">Original Videos</span>
          </h2>
          <p data-reveal className="mt-3 text-base leading-relaxed text-fog sm:text-lg">
            Yeh <span className="font-mono font-bold text-cream">{HANDLE}</span> ka live feed hai — original TikTok videos yahin chalti hain, aur nayi upload khud yahan aa jati hai.
          </p>
        </div>

        <div data-reveal className="mx-auto mt-12 max-w-6xl overflow-hidden rounded-3xl border border-edge bg-panel shadow-xl">
          {/* Single official TikTok card: profile + stats + videos */}
          <div className="border-b border-edge bg-panel p-5 sm:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src={profile.avatar}
                  alt={`${profile.nickname} portrait`}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    const img = e.currentTarget;
                    if (!img.src.endsWith("/images/tiktok-avatar.jpg")) {
                      img.src = "/images/tiktok-avatar.jpg";
                    } else {
                      img.src = "/images/abubakar-hero.jpg";
                    }
                  }}
                  className="h-20 w-20 shrink-0 rounded-2xl border border-gold/35 object-cover shadow-md"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate font-display text-xl font-bold text-cream sm:text-2xl">
                      {profile.nickname}
                    </h3>
                    {profile.verified && <VerifiedIcon className="h-4 w-4 shrink-0" />}
                  </div>
                  <p className="mt-0.5 truncate font-mono text-xs text-gold">{HANDLE}</p>
                  <p className="mt-1 text-xs text-fog">Punjab, Pakistan</p>
                  {profile.bio && (
                    <p className="mt-2 max-w-xl text-xs leading-relaxed text-fog">{profile.bio}</p>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2 lg:ml-auto">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/35 bg-mint/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-mint">
                  <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" />
                  {source === "live" ? "Live Sync" : "Official Profile"}
                </span>
                <button
                  type="button"
                  onClick={() => fetchTikTokProfile(true)}
                  disabled={refreshing}
                  className="rounded-lg border border-edge bg-ink/50 px-3 py-1.5 text-[11px] font-semibold text-fog transition-colors hover:border-gold/50 hover:text-gold disabled:opacity-50"
                >
                  {refreshing ? "Syncing..." : "↻ Sync"}
                </button>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                ["Following", profile.following],
                ["Followers", profile.followers],
                ["Likes", profile.likes],
                ["Videos", profile.videos],
              ].map(([label, value]) => (
                <div key={label} className="rounded-2xl border border-edge bg-ink/40 px-3 py-3 text-center">
                  <p className="font-display text-lg font-bold text-cream sm:text-xl">
                    {loadingProfile && value === 0 ? "…" : formatCount(Number(value))}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-fog">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <a
                href={SOCIALS.tiktok}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-tik px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-95"
              >
                <TikTokIcon className="h-4 w-4" /> Open TikTok Profile <ArrowUpRight className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={copyHandle}
                className="inline-flex items-center gap-2 rounded-xl border border-edge bg-ink/40 px-4 py-2.5 text-xs font-bold text-fog transition-colors hover:border-gold/50 hover:text-gold"
              >
                {copied ? <CheckIcon className="h-4 w-4 text-mint" /> : <CopyIcon className="h-4 w-4" />}
                {copied ? "Copied!" : `Copy ${HANDLE}`}
              </button>
            </div>
          </div>

          {/* Videos stay inside the same card */}
          <div className="border-t border-edge bg-ink/70">
            <div className="flex flex-col gap-2 border-b border-edge bg-coal px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-tik/15 text-tik">
                  <TikTokIcon className="h-4 w-4" />
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-cream sm:text-base">Original TikTok Videos</p>
                  <p className="text-[11px] text-fog">Profile ki latest original videos — isi card ke andar</p>
                </div>
              </div>
              <span className="sm:ml-auto rounded-full border border-edge bg-panel/70 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-fog">
                ← Swipe / Scroll →
              </span>
            </div>

            <div ref={wrapRef} className="relative min-h-[430px] overflow-hidden">
              {videos.length > 0 ? (
                <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 py-5 pb-6 sm:px-5 [scrollbar-width:auto] [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-neutral-500 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-track]:bg-neutral-800">
                  {videos.slice(0, 9).map((video, index) => {
                    const playerUrl = video.embedUrl || `https://www.tiktok.com/player/v1/${video.id}`;
                    const separator = playerUrl.includes("?") ? "&" : "?";
                    return (
                      <article key={video.id} className="group w-[245px] min-w-[245px] shrink-0 snap-start overflow-hidden rounded-2xl border border-edge bg-panel shadow-lg sm:w-[270px] sm:min-w-[270px] lg:w-[285px] lg:min-w-[285px]">
                        <div className="relative aspect-[9/16] overflow-hidden bg-black">
                          <iframe
                            src={`${playerUrl}${separator}music_info=1&description=1&controls=1&rel=0&loop=0`}
                            title={`${video.creatorName || profile.nickname} — TikTok video ${index + 1}`}
                            className="absolute inset-0 h-full w-full border-0"
                            loading={index < 2 ? "eager" : "lazy"}
                            allow="autoplay; encrypted-media; fullscreen; picture-in-picture; web-share"
                            allowFullScreen
                            referrerPolicy="strict-origin-when-cross-origin"
                          />
                        </div>
                        <div className="border-t border-edge p-3.5">
                          <div className="flex items-center gap-2">
                            <img
                              src={profile.avatar}
                              alt=""
                              className="h-7 w-7 rounded-full border border-edge object-cover"
                              loading="lazy"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-[11px] font-bold text-cream">{profile.nickname}</p>
                              <p className="truncate font-mono text-[9px] text-gold">{HANDLE}</p>
                            </div>
                          </div>
                          <p className="mt-3 line-clamp-2 min-h-9 text-xs leading-relaxed text-fog">
                            {video.desc || "Original Mahar Squad TikTok video"}
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <span className="text-[10px] text-fog">
                              {video.views > 0 ? `${formatCount(video.views)} views` : "Original video"}
                            </span>
                            <a
                              href={video.url || `https://www.tiktok.com/@${CREATOR_ID}/video/${video.id}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-tik px-2.5 py-1.5 text-[10px] font-bold text-white transition-transform hover:-translate-y-0.5"
                            >
                              TikTok <ArrowUpRight className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div className={status === "fallback" ? "hidden" : ""}>
                    <blockquote
                      className="tiktok-embed"
                      cite={SOCIALS.tiktok}
                      data-unique-id={CREATOR_ID}
                      data-embed-from="embed_page"
                      data-embed-type="creator"
                      style={{ maxWidth: "780px", minWidth: "288px", margin: "0 auto" }}
                    >
                      <section>
                        <a target="_blank" rel="noreferrer" href={SOCIALS.tiktok} title={HANDLE}>
                          {HANDLE}
                        </a>
                      </section>
                    </blockquote>
                  </div>

                  {status === "loading" && (
                    <div className="absolute inset-0 grid place-items-center bg-white">
                      <div className="w-full max-w-sm px-8 text-center">
                        <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-[3px] border-neutral-200 border-t-[#fe2c55]" />
                        <p className="font-display text-lg font-bold text-neutral-800">Feed connect ho rahi hai…</p>
                        <p className="mt-1 text-xs text-neutral-500">TikTok se live videos aa rahi hain</p>
                      </div>
                    </div>
                  )}

                  {status === "fallback" && videos.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-white to-neutral-100 px-6 py-10 text-center">
                      <img
                        src={profile.avatar}
                        alt={`${HANDLE} avatar`}
                        onError={(e) => {
                          e.currentTarget.src = "/images/abubakar-hero.jpg";
                        }}
                        className="h-24 w-24 rounded-full border-4 border-white object-cover shadow-xl"
                      />
                      <h3 className="mt-4 font-display text-xl font-bold text-neutral-900">{profile.nickname}</h3>
                      <p className="font-mono text-sm text-neutral-500">{HANDLE}</p>
                      <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-600">
                        Embedded feed is waqt load nahi ho saki — lekin asli videos aik tap door hain.
                      </p>
                      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                        <a
                          href={SOCIALS.tiktok}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-xl bg-[#fe2c55] px-6 py-3 text-sm font-bold text-white shadow-lg transition-transform hover:-translate-y-0.5"
                        >
                          <TikTokIcon className="h-4 w-4" /> TikTok pe kholo <ArrowUpRight className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={retryEmbed}
                          className="rounded-xl border border-neutral-300 bg-white px-6 py-3 text-sm font-bold text-neutral-700 transition-colors hover:border-neutral-500"
                        >
                          ↻ Dobara try karo
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
