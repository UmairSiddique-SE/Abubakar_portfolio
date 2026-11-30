import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { HANDLE, SOCIALS, SQUAD, type Member } from "../data";
import { toast, useScrollLock } from "../hooks";
import {
  formatCount,
  isValidVideo,
  mergeAndDedupeVideos,
  sortVideos,
  type VideoItem,
} from "../utils/validation";
import {
  ArrowUpRight,
  CheckIcon,
  CopyIcon,
  PlayIcon,
  TikTokIcon,
  VerifiedIcon,
  XIcon,
} from "./Icons";

interface TikTokProfile {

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

interface TikTokApiResponse {
  ok: boolean;
  source: "live" | "oembed" | "fallback";
  fetchedAt: string;
  profile: TikTokProfile;
  videos: VideoItem[];
}

type FeedTab = "videos" | "embed";

function cleanHandle(h?: string): string {
  return (h || "").replace(/^@+/, "").toLowerCase();
}

function defaultProfileFor(member: Member): TikTokProfile {
  const handle = cleanHandle(member.handle) || "funnyvelog607";
  return {
    uniqueId: handle,
    nickname: member.name,
    avatar: member.photo,
    bio: member.bio,
    verified: false,
    following: 0,
    followers: 0,
    likes: 0,
    videos: 0,
    profileUrl: member.tiktokUrl || SOCIALS.tiktok,
  };
}

/* ─── Official TikTok Embed Widget ─── */
function TikTokEmbedWidget({ uniqueId, profileUrl, nickname, avatar }: {

  profileUrl: string;
  nickname: string;
  avatar: string;
}) {
  // Simple iframe embed for the creator's TikTok page.
  // Directly using the iframe avoids dependence on the external embed.js script,
  // which can be blocked in some environments.
  const iframeSrc = `https://www.tiktok.com/embed/@${uniqueId}`;
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <iframe
        src={iframeSrc}
        title={`${nickname} official TikTok embed`}
        className="w-full max-w-96 h-[500px] border-0 rounded-xl"
        allow="autoplay; encrypted-media; picture-in-picture"
        sandbox="allow-scripts allow-same-origin allow-popups"
      />
      <a
        href={profileUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-xl bg-tik px-5 py-2.5 text-xs font-bold text-white"
      >
        <TikTokIcon className="h-4 w-4" /> Open @{uniqueId} on TikTok
      </a>
    </div>
  );
}

  profileUrl: string;
  nickname: string;
  avatar: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scriptLoadedRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;

    // Clear previous embed content
    container.innerHTML = "";

    // Create the blockquote element that TikTok embed.js will process
    const blockquote = document.createElement("blockquote");
    blockquote.className = "tiktok-embed";
    blockquote.setAttribute("cite", profileUrl);
    blockquote.setAttribute("data-unique-id", uniqueId);
    blockquote.setAttribute("data-embed-type", "creator");
    blockquote.style.maxWidth = "780px";
    blockquote.style.minWidth = "288px";
    blockquote.style.width = "100%";
    blockquote.style.margin = "0 auto";

    // Fallback content inside blockquote (shown until embed.js processes it)
    const fallbackSection = document.createElement("section");
    fallbackSection.style.cssText = "display:flex;flex-direction:column;align-items:center;gap:12px;padding:48px 16px;text-align:center;";
    fallbackSection.innerHTML = `
      <img src="${avatar}" alt="${nickname}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid rgba(212,175,90,0.4);" onerror="this.style.display='none'" />
      <p style="font-size:18px;font-weight:700;">${nickname}</p>
      <p style="font-size:12px;opacity:0.7;">@${uniqueId}</p>
      <p style="font-size:13px;opacity:0.6;">Loading TikTok videos...</p>
      <a href="${profileUrl}" target="_blank" rel="noreferrer" style="display:inline-flex;align-items:center;gap:8px;background:#fe2c55;color:#fff;padding:10px 20px;border-radius:12px;text-decoration:none;font-size:13px;font-weight:700;">
        ♪ Open @${uniqueId} on TikTok ↗
      </a>
    `;
    blockquote.appendChild(fallbackSection);
    container.appendChild(blockquote);

    // Load or re-trigger embed.js
    const loadAndRender = () => {
      const w = window as unknown as {
        tiktokEmbed?: { lib?: { render?: (els?: Element[]) => void } };
      };

      if (w.tiktokEmbed?.lib?.render) {
        // embed.js already loaded — just re-render
        w.tiktokEmbed.lib.render([blockquote]);
      } else if (!scriptLoadedRef.current) {
        // First load: inject embed.js
        scriptLoadedRef.current = true;
        const existingScripts = document.querySelectorAll('script[src*="tiktok.com/embed.js"]');
        existingScripts.forEach((s) => s.remove());

        const script = document.createElement("script");
        script.src = "https://www.tiktok.com/embed.js";
        script.async = true;
        script.onload = () => {
          const w2 = window as unknown as {
            tiktokEmbed?: { lib?: { render?: (els?: Element[]) => void } };
          };
          // Give embed.js a moment to initialize
          setTimeout(() => {
            w2.tiktokEmbed?.lib?.render?.([blockquote]);
          }, 300);
        };
        document.body.appendChild(script);
      } else {
        // Script was loaded before but tiktokEmbed is not ready — re-inject
        const existingScripts = document.querySelectorAll('script[src*="tiktok.com/embed.js"]');
        existingScripts.forEach((s) => s.remove());
        scriptLoadedRef.current = false;

        const script = document.createElement("script");
        script.src = "https://www.tiktok.com/embed.js";
        script.async = true;
        script.onload = () => {
          scriptLoadedRef.current = true;
          const w2 = window as unknown as {
            tiktokEmbed?: { lib?: { render?: (els?: Element[]) => void } };
          };
          setTimeout(() => {
            w2.tiktokEmbed?.lib?.render?.([blockquote]);
          }, 300);
        };
        document.body.appendChild(script);
      }
    };

    // Small delay to ensure DOM is ready
    const timer = setTimeout(loadAndRender, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [uniqueId, profileUrl, nickname, avatar]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-[500px] flex-col items-center justify-center overflow-x-auto"
      aria-label={`${nickname} TikTok official embed`}
    />
  );
}

/* ─── Video Modal (inline player) ─── */
function VideoModal({
  video,
  onClose,
}: {
  video: VideoItem | null;
  onClose: () => void;
}) {
  useScrollLock(Boolean(video));

  useEffect(() => {
    if (!video) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`${video.creatorName} TikTok video player`}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-edge bg-panel shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-edge px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-cream">{video.creatorName}</p>
            <p className="truncate font-mono text-xs text-gold">{video.creatorHandle}</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={video.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-tik px-3 py-1.5 text-xs font-bold text-white"
            >
              TikTok <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="grid h-8 w-8 place-items-center rounded-lg border border-edge text-fog hover:border-gold hover:text-gold"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="aspect-[9/16] max-h-[75vh] w-full bg-black">
          <iframe
            src={video.embedUrl}
            title={video.desc}
            className="h-full w-full border-0"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

/* ─── Main TikTok Live Section ─── */
export default function TikTokLive() {
  const [selectedSlug, setSelectedSlug] = useState<string>("all");
  // Default to "embed" since server-side API can't reliably fetch TikTok videos
  const [tab, setTab] = useState<FeedTab>("embed");
  const [visibleCount, setVisibleCount] = useState<number>(6);
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [copied, setCopied] = useState(false);

  const [profilesByHandle, setProfilesByHandle] = useState<Record<string, TikTokProfile>>({});
  const [videosByHandle, setVideosByHandle] = useState<Record<string, VideoItem[]>>({});
  const [sourceByHandle, setSourceByHandle] = useState<Record<string, TikTokApiResponse["source"]>>({});
  const [errorByHandle, setErrorByHandle] = useState<Record<string, boolean>>({});
  const [loadingHandles, setLoadingHandles] = useState<Record<string, boolean>>({});
  const [refreshing, setRefreshing] = useState(false);

  const verifiedCreators = useMemo(
    () => SQUAD.filter((m) => Boolean(m.handle)),
    []
  );

  const selectedMember = useMemo(
    () => SQUAD.find((m) => m.slug === selectedSlug) || SQUAD[0],
    [selectedSlug]
  );

  const activeHandle = cleanHandle(selectedMember.handle) || "funnyvelog607";

  const fetchCreatorFeed = useCallback(async (handle: string, fresh = false) => {
    setLoadingHandles((prev) => ({ ...prev, [handle]: true }));
    setErrorByHandle((prev) => ({ ...prev, [handle]: false }));
    try {
      const qs = new URLSearchParams({ handle });
      if (fresh) qs.set("fresh", "1");
      const res = await fetch(`/api/tiktok?${qs.toString()}`, {
        headers: { Accept: "application/json" },
      });
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) {
        throw new Error("API unavailable");
      }
      const data = (await res.json()) as TikTokApiResponse;
      if (data?.profile) {
        setProfilesByHandle((prev) => ({
          ...prev,
          [handle]: data.profile,
        }));
      }
      const validVideos = Array.isArray(data?.videos)
        ? data.videos.filter(isValidVideo)
        : [];
      setVideosByHandle((prev) => ({ ...prev, [handle]: validVideos }));
      if (data?.source) {
        setSourceByHandle((prev) => ({ ...prev, [handle]: data.source }));
      }
    } catch {
      setErrorByHandle((prev) => ({ ...prev, [handle]: true }));
    } finally {
      setLoadingHandles((prev) => ({ ...prev, [handle]: false }));
    }
  }, []);

  // Load Mahar Abubakar + verified squad feeds on mount
  useEffect(() => {
    verifiedCreators.forEach((m) => {
      const h = cleanHandle(m.handle);
      if (h) void fetchCreatorFeed(h, false);
    });
  }, [verifiedCreators, fetchCreatorFeed]);

  const handleSync = async () => {
    setRefreshing(true);
    if (selectedSlug === "all") {
      await Promise.all(
        verifiedCreators.map((m) => {
          const h = cleanHandle(m.handle);
          return h ? fetchCreatorFeed(h, true) : Promise.resolve();
        })
      );
      toast("Squad TikTok feeds synced");
    } else if (selectedMember.handle) {
      await fetchCreatorFeed(activeHandle, true);
      toast(`${selectedMember.name} feed synced`);
    }
    setRefreshing(false);
  };

  const displayProfile: TikTokProfile = useMemo(() => {
    if (selectedSlug === "all") {
      return profilesByHandle["funnyvelog607"] || defaultProfileFor(SQUAD[0]);
    }
    return profilesByHandle[activeHandle] || defaultProfileFor(selectedMember);
  }, [selectedSlug, profilesByHandle, activeHandle, selectedMember]);

  const displayedVideos = useMemo(() => {
    const lists =
      selectedSlug === "all"
        ? verifiedCreators.map((m) => videosByHandle[cleanHandle(m.handle)] || [])
        : [selectedMember.handle ? videosByHandle[activeHandle] || [] : []];

    const deduped = mergeAndDedupeVideos(lists);
    return sortVideos(deduped, "latest");
  }, [selectedSlug, verifiedCreators, videosByHandle, selectedMember, activeHandle]);

  const isLoading =
    selectedSlug === "all"
      ? verifiedCreators.some((m) => loadingHandles[cleanHandle(m.handle)])
      : Boolean(selectedMember.handle && loadingHandles[activeHandle]);

  const hasApiError =
    selectedSlug === "all"
      ? verifiedCreators.every((m) => errorByHandle[cleanHandle(m.handle)])
      : Boolean(selectedMember.handle && errorByHandle[activeHandle]);

  const activeSource = sourceByHandle[activeHandle] || "fallback";

  const copyHandle = async () => {
    const target = selectedMember.handle || HANDLE;
    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      toast(`${target} copied`);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast(target);
    }
  };

  // Determine the embed handle for Official Embed tab
  const embedHandle = selectedSlug === "all"
    ? "funnyvelog607"
    : cleanHandle(selectedMember.handle) || "";

  const embedProfileUrl = selectedSlug === "all"
    ? SOCIALS.tiktok
    : selectedMember.tiktokUrl || "";

  return (
    <section id="live" className="relative border-t border-edge bg-coal/35 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p data-reveal className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-gold">
            <TikTokIcon className="h-3.5 w-3.5" /> Official TikTok Squad Feed
          </p>
          <h2 data-reveal className="mt-4 font-display text-4xl font-bold tracking-tight text-cream sm:text-5xl">
            Live Profiles &amp; <span className="italic grad-text">Original Videos</span>
          </h2>
          <p data-reveal className="mt-3 text-base leading-relaxed text-fog">
            Watch verified TikTok videos from Mahar Abubakar and the complete Mahar Squad, or open any video directly on TikTok.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-7xl gap-6 lg:grid-cols-[310px_minmax(0,1fr)]">
          {/* Left: Creator Live Profile Card */}
          <aside className="h-fit rounded-3xl border border-edge bg-panel p-6 shadow-lg">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/35 bg-mint/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-mint">
                <span className="h-1.5 w-1.5 rounded-full bg-mint animate-pulse" />
                {activeSource === "live" ? "Live Sync" : "Official Profile"}
              </span>
              <button
                type="button"
                onClick={handleSync}
                disabled={refreshing}
                className="rounded-lg border border-edge bg-ink/50 px-2.5 py-1 text-[11px] font-semibold text-fog transition-colors hover:border-gold/50 hover:text-gold disabled:opacity-50"
              >
                {refreshing ? "Syncing..." : "↻ Sync"}
              </button>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <img
                key={displayProfile.avatar}
                src={displayProfile.avatar}
                alt={`${displayProfile.nickname} portrait`}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.src.endsWith(selectedMember.photo)) {
                    img.src = selectedMember.photo;
                  } else {
                    img.src = "/images/abubakar-hero.jpg";
                  }
                }}
                className="h-20 w-20 shrink-0 rounded-2xl border border-gold/35 object-cover shadow-md"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate font-display text-xl font-bold text-cream">
                    {displayProfile.nickname}
                  </h3>
                  {displayProfile.verified && <VerifiedIcon className="h-4 w-4 shrink-0" />}
                </div>
                <p className="mt-0.5 truncate font-mono text-xs text-gold">
                  {selectedMember.handle ? `@${displayProfile.uniqueId}` : selectedMember.role}
                </p>
                <p className="mt-1 text-xs text-fog">Punjab, Pakistan</p>
              </div>
            </div>

            {displayProfile.bio && (
              <p className="mt-4 rounded-2xl border border-edge bg-ink/40 px-3.5 py-2.5 text-xs leading-relaxed text-fog">
                {displayProfile.bio}
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {[
                { label: "Following", val: formatCount(displayProfile.following) },
                { label: "Followers", val: formatCount(displayProfile.followers) },
                { label: "Likes", val: formatCount(displayProfile.likes) },
                { label: "Videos", val: formatCount(displayProfile.videos) },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-edge bg-ink/40 p-3 text-center">
                  <p className="font-display text-xl font-bold text-cream">
                    {isLoading && selectedSlug !== "all" ? "..." : stat.val}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-fog">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {selectedMember.tiktokUrl || selectedSlug === "all" ? (
              <>
                <a
                  href={displayProfile.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-tik py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-95"
                >
                  <TikTokIcon className="h-4 w-4" /> Open TikTok Profile <ArrowUpRight className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  onClick={copyHandle}
                  className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-edge bg-ink/40 py-2.5 text-xs font-bold text-fog transition-colors hover:border-gold/50 hover:text-gold"
                >
                  {copied ? <CheckIcon className="h-4 w-4 text-mint" /> : <CopyIcon className="h-4 w-4" />}
                  {copied ? "Copied!" : `Copy ${selectedMember.handle || HANDLE}`}
                </button>
              </>
            ) : (
              <a
                href={`/creators/${selectedMember.profileSlug}/`}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-gold/50 bg-gold/10 py-3 text-sm font-bold text-gold transition-colors hover:bg-gold/15"
              >
                View Creator Profile <ArrowUpRight className="h-4 w-4" />
              </a>
            )}
          </aside>

          {/* Right: Squad Video System */}
          <div className="min-w-0 rounded-3xl border border-edge bg-panel p-4 shadow-lg sm:p-6">
            {/* Creator Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-edge pb-4">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Filter videos by creator">
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedSlug === "all"}
                  onClick={() => {
                    setSelectedSlug("all");
                    setVisibleCount(6);
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedSlug === "all"
                      ? "bg-gold text-[#09090d]"
                      : "border border-edge bg-ink/40 text-fog hover:border-gold/40 hover:text-cream"
                  }`}
                >
                  All Squad
                </button>
                {SQUAD.map((m) => (
                  <button
                    key={m.slug}
                    type="button"
                    role="tab"
                    aria-selected={selectedSlug === m.slug}
                    onClick={() => {
                      setSelectedSlug(m.slug);
                      setVisibleCount(6);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      selectedSlug === m.slug
                        ? "bg-gold text-[#09090d]"
                        : "border border-edge bg-ink/40 text-fog hover:border-gold/40 hover:text-cream"
                    }`}
                  >
                    {m.name}
                  </button>
                ))}
              </div>

              {/* Feed Mode Tabs removed – only Official Embed is shown */}
              <div className="flex items-center gap-1 rounded-xl border border-edge bg-ink/40 p-1">
                {(
                  [
                    { id: "embed" as FeedTab, label: "Official Embed" },
                    { id: "videos" as FeedTab, label: `Videos (${displayedVideos.length})` },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      tab === t.id
                        ? "bg-panel text-gold shadow-sm"
                        : "text-fog hover:text-cream"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content Area */}
            {tab === "embed" ? (
              <div className="mt-5 rounded-2xl border border-edge bg-ink/30 p-4">
                {embedHandle ? (
                  <TikTokEmbedWidget
                    key={embedHandle}
                    uniqueId={embedHandle}
                    profileUrl={embedProfileUrl || `https://www.tiktok.com/@${embedHandle}`}
                    nickname={displayProfile.nickname}
                    avatar={displayProfile.avatar}
                  />
                ) : (
                  /* No TikTok handle (e.g., Abdullah) */
                  <div className="py-16 text-center">
                    <p className="font-display text-xl font-bold text-cream">{selectedMember.name}</p>
                    <p className="mt-2 max-w-md mx-auto text-sm text-fog">
                      No public TikTok handle is currently linked for {selectedMember.name}. Explore his profile or watch the main squad feed on{" "}
                      <a href={SOCIALS.tiktok} target="_blank" rel="noreferrer" className="text-gold underline">
                        {HANDLE}
                      </a>.
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-3">
                      <a
                        href={`/creators/${selectedMember.profileSlug}/`}
                        className="rounded-xl border border-gold/50 px-5 py-2.5 text-xs font-bold text-gold hover:bg-gold/10"
                      >
                        Open {selectedMember.name}&apos;s Profile
                      </a>
                      <button
                        type="button"
                        onClick={() => setSelectedSlug("all")}
                        className="rounded-xl bg-tik px-5 py-2.5 text-xs font-bold text-white"
                      >
                        View All Squad Videos
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : /* Videos tab — API-driven cards */
            !selectedMember.handle && selectedSlug !== "all" ? (
              <div className="mt-6 rounded-2xl border border-edge bg-ink/30 px-6 py-14 text-center">
                <p className="font-display text-2xl font-bold text-cream">{selectedMember.name}</p>
                <p className="mt-2 text-sm text-fog">
                  {selectedMember.name} appears in Mahar Squad skits on{" "}
                  <a href={SOCIALS.tiktok} target="_blank" rel="noreferrer" className="font-mono text-gold underline">
                    {HANDLE}
                  </a>
                  . A separate personal TikTok handle is not listed yet.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <a
                    href={`/creators/${selectedMember.profileSlug}/`}
                    className="rounded-xl border border-gold/50 px-5 py-2.5 text-xs font-bold text-gold hover:bg-gold/10"
                  >
                    Open {selectedMember.name}&apos;s Profile
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedSlug("all")}
                    className="rounded-xl bg-tik px-5 py-2.5 text-xs font-bold text-white"
                  >
                    View All Squad Videos
                  </button>
                </div>
              </div>
            ) : isLoading && displayedVideos.length === 0 ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Loading videos">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="overflow-hidden rounded-2xl border border-edge bg-ink/35">
                    <div className="aspect-[9/14] animate-pulse bg-edge/50" />
                    <div className="space-y-2 p-3.5">
                      <div className="h-3 w-2/3 animate-pulse rounded bg-edge/70" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-edge/50" />
                    </div>
                  </div>
                ))}
              </div>
            ) : displayedVideos.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-edge bg-ink/30 px-6 py-14 text-center">
                <p className="font-display text-2xl font-bold text-cream">
                  {hasApiError ? "TikTok feed temporarily unavailable" : "No videos returned from API"}
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-fog">
                  TikTok restricts automated server requests. Switch to <strong>Official Embed</strong> to see live videos directly from TikTok, or open the profile on TikTok.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setTab("embed")}
                    className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-[#09090d]"
                  >
                    <TikTokIcon className="h-4 w-4" /> Switch to Official Embed
                  </button>
                  <a
                    href={displayProfile.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-tik px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <TikTokIcon className="h-4 w-4" /> Open @{displayProfile.uniqueId} on TikTok
                  </a>
                  <button
                    type="button"
                    onClick={handleSync}
                    className="rounded-xl border border-edge px-5 py-2.5 text-xs font-bold text-cream hover:border-gold"
                  >
                    Retry Sync
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {displayedVideos.slice(0, visibleCount).map((video) => (
                    <article
                      key={video.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-edge bg-ink/35 transition-all hover:-translate-y-0.5 hover:border-gold/50"
                    >
                      <button
                        type="button"
                        onClick={() => setActiveVideo(video)}
                        className="relative aspect-[9/14] w-full overflow-hidden bg-coal text-left"
                        aria-label={`Play ${video.creatorName} video`}
                      >
                        {video.cover ? (
                          <img
                            src={video.cover}
                            alt={video.desc}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : null}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
                        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                          {video.creatorHandle}
                        </span>
                        <span className="absolute inset-0 grid place-items-center">
                          <span className="grid h-12 w-12 place-items-center rounded-full border border-white/30 bg-black/55 text-white backdrop-blur-sm transition-transform group-hover:scale-110">
                            <PlayIcon className="h-5 w-5" />
                          </span>
                        </span>
                        {(video.views > 0 || video.likes > 0) && (
                          <div className="absolute inset-x-3 bottom-3 flex items-center gap-3 text-[11px] font-semibold text-white/90">
                            {video.views > 0 && <span>{formatCount(video.views)} views</span>}
                            {video.likes > 0 && <span>{formatCount(video.likes)} likes</span>}
                          </div>
                        )}
                      </button>

                      <div className="flex flex-1 flex-col justify-between p-3.5">
                        <div>
                          <p className="text-[11px] font-bold uppercase tracking-wider text-gold">
                            {video.creatorName}
                          </p>
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-cream/90">
                            {video.desc}
                          </p>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-edge/70 pt-2.5">
                          <button
                            type="button"
                            onClick={() => setActiveVideo(video)}
                            className="text-xs font-bold text-cream hover:text-gold"
                          >
                            Watch inline
                          </button>
                          <a
                            href={video.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-tik hover:underline"
                          >
                            TikTok <ArrowUpRight className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {visibleCount < displayedVideos.length && (
                  <div className="mt-6 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 6)}
                      className="rounded-xl border border-gold/50 bg-panel px-6 py-2.5 text-xs font-bold text-gold transition-colors hover:bg-gold hover:text-[#09090d]"
                    >
                      Load More Videos ({displayedVideos.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <VideoModal video={activeVideo} onClose={() => setActiveVideo(null)} />
    </section>
  );
}
