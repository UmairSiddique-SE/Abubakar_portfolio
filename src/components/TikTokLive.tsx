import { useCallback, useEffect, useRef, useState } from "react";

import { formatCount } from "../utils/validation";
import { ArrowUpRight, CheckIcon, CopyIcon, TikTokIcon, VerifiedIcon } from "./Icons";

const HANDLE = "funnyvelog607";
const TIKTOK_URL = `https://www.tiktok.com/@${HANDLE}`;

interface Profile {
  uniqueId: string;
  nickname: string;
  avatar: string;
  bio: string;
  verified: boolean;
  following: number;
  followers: number;
  likes: number;
  videos: number;
}

const DEFAULT_PROFILE: Profile = {
  uniqueId: HANDLE,
  nickname: "Mahar Abubakar",
  avatar: "/images/abubakar-hero.jpg",
  bio: "funny 🤣😆 videos",
  verified: false,
  following: 0,
  followers: 0,
  likes: 0,
  videos: 0,
};

/* ── Official TikTok Creator Embed (renders blockquote as JSX so embed.js finds it) ── */
function TikTokCreatorEmbed({ profile }: { profile: Profile }) {
  const embedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Remove any stale embed.js and reinject fresh every time creator changes
    document.querySelectorAll('script[src*="tiktok.com/embed.js"]').forEach((s) => s.remove());

    const script = document.createElement("script");
    script.src = "https://www.tiktok.com/embed.js";
    script.async = true;
    script.onload = () => {
      const w = window as unknown as {
        tiktokEmbed?: { lib?: { render?: (els?: Element[]) => void } };
      };
      const bq = embedRef.current?.querySelector(".tiktok-embed");
      if (bq) {
        setTimeout(() => w.tiktokEmbed?.lib?.render?.([bq]), 300);
      } else {
        setTimeout(() => w.tiktokEmbed?.lib?.render?.(), 300);
      }
    };
    document.body.appendChild(script);

    return () => { script.remove(); };
  }, []);

  return (
    <div ref={embedRef} className="flex min-h-[500px] w-full flex-col overflow-x-auto">
      {/* blockquote must be JSX (not created via JS) so embed.js detects it on page scan */}
      <blockquote
        className="tiktok-embed"
        cite={TIKTOK_URL}
        data-unique-id={HANDLE}
        data-embed-type="creator"
        style={{ maxWidth: "100%", minWidth: "288px", width: "100%", margin: "0 auto" }}
      >
        {/* Fallback shown until embed.js replaces it */}
        <section className="flex flex-col items-center justify-center gap-4 py-16 text-center">
          <img
            src={profile.avatar}
            alt={profile.nickname}
            className="h-20 w-20 rounded-full border-2 border-gold/40 object-cover"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <div>
            <p className="font-display text-lg font-bold text-cream">{profile.nickname}</p>
            <p className="mt-1 font-mono text-xs text-gold">@{HANDLE}</p>
          </div>
          <p className="text-sm text-fog">TikTok videos load hua rahe hain…</p>
          <a
            href={TIKTOK_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-tik px-5 py-2.5 text-sm font-bold text-white"
          >
            <TikTokIcon className="h-4 w-4" /> Open @{HANDLE} on TikTok
          </a>
        </section>
      </blockquote>
    </div>
  );
}

export default function TikTokLive() {
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [source, setSource] = useState<"live" | "oembed" | "fallback">("fallback");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const fetchProfile = useCallback(async (fresh = false) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ handle: HANDLE });
      if (fresh) qs.set("fresh", "1");
      const res = await fetch(`/api/tiktok?${qs}`, { headers: { Accept: "application/json" } });
      const ct = res.headers.get("content-type") || "";
      if (!res.ok || !ct.includes("application/json")) throw new Error("unavailable");
      const data = await res.json();
      if (data?.profile?.uniqueId) {
        setProfile({ ...DEFAULT_PROFILE, ...data.profile });
        setSource(data.source ?? "fallback");
      }
    } catch {
      // Keep default profile — embed still works
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void fetchProfile(); }, [fetchProfile]);

  const copyHandle = async () => {
    try {
      await navigator.clipboard.writeText(`@${HANDLE}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* ignore */ }
  };

  return (
    <section id="live" className="relative border-t border-edge bg-coal/35 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="mx-auto max-w-2xl text-center">
          <p
            data-reveal
            className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-gold"
          >
            <TikTokIcon className="h-3.5 w-3.5" /> Official TikTok Feed
          </p>
          <h2
            data-reveal
            className="mt-4 font-display text-4xl font-bold tracking-tight text-cream sm:text-5xl"
          >
            Live Profiles &amp;{" "}
            <span className="italic grad-text">Original Videos</span>
          </h2>
          <p data-reveal className="mt-3 text-base leading-relaxed text-fog">
            Watch verified TikTok videos from Mahar Abubakar (@{HANDLE}) directly below.
          </p>
        </div>

        {/* Two-panel layout */}
        <div className="mx-auto mt-12 grid max-w-7xl gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">

          {/* ── Left: Profile Card ── */}
          <aside className="h-fit rounded-3xl border border-edge bg-panel p-6 shadow-lg">
            {/* Live badge + sync */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/35 bg-mint/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-mint">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
                {source === "live" ? "Live Sync" : "Official Profile"}
              </span>
              <button
                type="button"
                onClick={() => fetchProfile(true)}
                disabled={loading}
                className="rounded-lg border border-edge bg-ink/50 px-2.5 py-1 text-[11px] font-semibold text-fog transition-colors hover:border-gold/50 hover:text-gold disabled:opacity-50"
              >
                {loading ? "Syncing…" : "↻ Sync"}
              </button>
            </div>

            {/* Avatar + name */}
            <div className="mt-5 flex items-center gap-4">
              <img
                src={profile.avatar}
                alt={profile.nickname}
                referrerPolicy="no-referrer"
                onError={(e) => { e.currentTarget.src = "/images/abubakar-hero.jpg"; }}
                className="h-20 w-20 shrink-0 rounded-2xl border border-gold/35 object-cover shadow-md"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate font-display text-xl font-bold text-cream">
                    {profile.nickname}
                  </h3>
                  {profile.verified && <VerifiedIcon className="h-4 w-4 shrink-0" />}
                </div>
                <p className="mt-0.5 truncate font-mono text-xs text-gold">@{HANDLE}</p>
                <p className="mt-1 text-xs text-fog">Punjab, Pakistan</p>
              </div>
            </div>

            {/* Bio */}
            {profile.bio && (
              <p className="mt-4 rounded-2xl border border-edge bg-ink/40 px-3.5 py-2.5 text-xs leading-relaxed text-fog">
                {profile.bio}
              </p>
            )}

            {/* Stats grid */}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              {[
                { label: "Following", val: formatCount(profile.following) },
                { label: "Followers", val: formatCount(profile.followers) },
                { label: "Likes",     val: formatCount(profile.likes) },
                { label: "Videos",    val: formatCount(profile.videos) },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl border border-edge bg-ink/40 p-3 text-center">
                  <p className="font-display text-xl font-bold text-cream">
                    {loading ? "…" : s.val}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wider text-fog">
                    {s.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Buttons */}
            <a
              href={TIKTOK_URL}
              target="_blank"
              rel="noreferrer"
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-tik py-3 text-sm font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:opacity-95"
            >
              <TikTokIcon className="h-4 w-4" /> Open TikTok Profile{" "}
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={copyHandle}
              className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-edge bg-ink/40 py-2.5 text-xs font-bold text-fog transition-colors hover:border-gold/50 hover:text-gold"
            >
              {copied ? (
                <CheckIcon className="h-4 w-4 text-mint" />
              ) : (
                <CopyIcon className="h-4 w-4" />
              )}
              {copied ? "Copied!" : `Copy @${HANDLE}`}
            </button>
          </aside>

          {/* ── Right: Official TikTok Creator Embed ── */}
          <div className="min-w-0 overflow-hidden rounded-3xl border border-edge bg-panel p-4 shadow-lg sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-edge pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-cream">Original TikTok Feed</h3>
                <p className="mt-0.5 text-xs text-fog">
                  Public funny videos &amp; engagement from @{HANDLE}
                </p>
              </div>
              <a
                href={TIKTOK_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-tik px-4 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                <TikTokIcon className="h-3.5 w-3.5" /> TikTok{" "}
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>

            {/* The actual TikTok creator embed widget */}
            <TikTokCreatorEmbed profile={profile} />
          </div>
        </div>
      </div>
    </section>
  );
}
