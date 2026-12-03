import type { IncomingMessage, ServerResponse } from "node:http";

const DEFAULT_HANDLE = "funnyvelog607";

/**
 * Verified Mahar Squad TikTok handles.
 * Restricting the API to verified handles prevents open-proxy / scraping abuse
 * while supporting all squad members.
 */
const VERIFIED_HANDLES: Record<string, { name: string; bio: string; fallbackAvatar: string }> = {
  funnyvelog607: {
    name: "Mahar Abubakar",
    bio: "funny 🤣😆 videos · Punjab, Pakistan",
    fallbackAvatar: "/images/tiktok-avatar.jpg",
  },
  umair70320: {
    name: "Raja Umair",
    bio: "Camera & Cuts · Mahar Squad · Punjab, Pakistan",
    fallbackAvatar: "/images/abubakar-hero.jpg",
  },
  maharilyas44: {
    name: "Mahar Ilyas",
    bio: "Manager & Brand Deals · Mahar Squad · Punjab, Pakistan",
    fallbackAvatar: "/images/abubakar-hero.jpg",
  },
  mujtabahadii416: {
    name: "Raja Mujtaba",
    bio: "Trends & Performance · Mahar Squad · Punjab, Pakistan",
    fallbackAvatar: "/images/abubakar-hero.jpg",
  },
};

export interface TikTokProfile {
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

export interface TikTokVideo {
  id: string;
  creatorHandle: string;
  creatorName: string;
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

export interface TikTokApiPayload {
  ok: boolean;
  source: "live" | "oembed" | "fallback";
  fetchedAt: string;
  cached?: boolean;
  profile: TikTokProfile;
  videos: TikTokVideo[];
}

// In-memory cache & simple per-IP rate limiter for warm serverless instances
const CACHE_TTL_MS = 5 * 60 * 1000;
const responseCache = new Map<string, { expiresAt: number; payload: TikTokApiPayload }>();

const RATE_WINDOW_MS = 60 * 1000;
const RATE_MAX_REQUESTS = 45;
const rateBuckets = new Map<string, { resetAt: number; count: number }>();

function getClientIp(req: IncomingMessage): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    return fwd.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const bucket = rateBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(ip, { resetAt: now + RATE_WINDOW_MS, count: 1 });
    return false;
  }
  bucket.count += 1;
  return bucket.count > RATE_MAX_REQUESTS;
}

export function normalizeHandle(raw: string | null): string | null {
  if (!raw) return DEFAULT_HANDLE;
  const cleaned = raw.trim().replace(/^@+/, "").toLowerCase();
  if (!/^[a-z0-9._]{2,32}$/.test(cleaned)) return null;
  if (!Object.prototype.hasOwnProperty.call(VERIFIED_HANDLES, cleaned)) return null;
  return cleaned;
}

function toNumber(val: unknown): number {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function proxyTikTokImage(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("https://")) return trimmed;
  return `/api/tiktok-image?url=${encodeURIComponent(trimmed)}`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 7000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function extractMetaOgImage(html: string): string {
  const m1 = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
  if (m1?.[1]) return m1[1];
  const m2 = html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  return m2?.[1] || "";
}

function extractJsonBlock(html: string, scriptId: string): Record<string, any> | null {
  const escapedId = scriptId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`<script[^>]*id=["']${escapedId}["'][^>]*>([\\s\\S]*?)<\\/script>`, "i");
  const match = html.match(regex);
  if (!match || !match[1]) return null;
  try {
    return JSON.parse(match[1].trim()) as Record<string, any>;
  } catch {
    return null;
  }
}

export function deduplicateVideos(videos: TikTokVideo[]): TikTokVideo[] {
  const seen = new Set<string>();
  const out: TikTokVideo[] = [];
  for (const v of videos) {
    if (!v.id || !/^\d{10,25}$/.test(v.id)) continue;
    if (seen.has(v.id)) continue;
    seen.add(v.id);
    out.push(v);
  }
  return out;
}

function parseFromUniversalData(
  data: Record<string, any>,
  handle: string,
  creatorName: string
): {
  profile: Partial<TikTokProfile> | null;
  videos: TikTokVideo[];
} {
  const profileUrl = `https://www.tiktok.com/@${handle}`;
  const defaultScope = data?.__DEFAULT_SCOPE__ ?? data;
  const userDetail = defaultScope?.["webapp.user-detail"] ?? defaultScope?.userDetail;
  const userInfo = userDetail?.userInfo;
  const user = userInfo?.user;
  const stats = userInfo?.stats ?? userInfo?.statsV2;

  let profile: Partial<TikTokProfile> | null = null;
  if (user) {
    profile = {
      uniqueId: String(user.uniqueId || handle),
      nickname: String(user.nickname || creatorName),
      avatar: String(user.avatarLarger || user.avatarMedium || user.avatarThumb || ""),
      bio: String(user.signature || ""),
      verified: Boolean(user.verified),
      following: toNumber(stats?.followingCount),
      followers: toNumber(stats?.followerCount),
      likes: toNumber(stats?.heartCount ?? stats?.heart),
      videos: toNumber(stats?.videoCount),
      profileUrl,
    };
  }

  const videos: TikTokVideo[] = [];
  const itemListRaw =
    defaultScope?.["webapp.user-detail"]?.itemList ??
    defaultScope?.["webapp.video-detail"]?.itemList ??
    defaultScope?.ItemModule;

  const items: any[] = Array.isArray(itemListRaw)
    ? itemListRaw
    : itemListRaw && typeof itemListRaw === "object"
      ? Object.values(itemListRaw)
      : [];

  for (const item of items) {
    if (!item || !item.id) continue;
    const id = String(item.id);
    const vStats = item.stats ?? item.statsV2 ?? {};
    const videoMeta = item.video ?? {};
    videos.push({
      id,
      creatorHandle: `@${handle}`,
      creatorName,
      desc: String(item.desc || `${creatorName} (@${handle}) TikTok video`),
      cover: String(videoMeta.cover || videoMeta.originCover || videoMeta.dynamicCover || ""),
      createTime: toNumber(item.createTime),
      views: toNumber(vStats.playCount),
      likes: toNumber(vStats.diggCount),
      comments: toNumber(vStats.commentCount),
      shares: toNumber(vStats.shareCount),
      saves: toNumber(vStats.collectCount),
      duration: toNumber(videoMeta.duration),
      url: `https://www.tiktok.com/@${handle}/video/${id}`,
      embedUrl: `https://www.tiktok.com/player/v1/${id}`,
    });
  }

  return { profile, videos: deduplicateVideos(videos).slice(0, 18) };
}

function parseFromSigiState(
  data: Record<string, any>,
  handle: string,
  creatorName: string
): {
  profile: Partial<TikTokProfile> | null;
  videos: TikTokVideo[];
} {
  const profileUrl = `https://www.tiktok.com/@${handle}`;
  const userModule = data?.UserModule;
  const users = userModule?.users ?? {};
  const statsMap = userModule?.stats ?? {};
  const user = users[handle] ?? (Object.values(users)[0] as Record<string, any> | undefined);
  const stats =
    (user?.uniqueId && statsMap[user.uniqueId]) ||
    statsMap[handle] ||
    (Object.values(statsMap)[0] as Record<string, any> | undefined);

  let profile: Partial<TikTokProfile> | null = null;
  if (user) {
    profile = {
      uniqueId: String(user.uniqueId || handle),
      nickname: String(user.nickname || creatorName),
      avatar: String(user.avatarLarger || user.avatarMedium || user.avatarThumb || ""),
      bio: String(user.signature || ""),
      verified: Boolean(user.verified),
      following: toNumber(stats?.followingCount),
      followers: toNumber(stats?.followerCount),
      likes: toNumber(stats?.heartCount ?? stats?.heart),
      videos: toNumber(stats?.videoCount),
      profileUrl,
    };
  }

  const videos: TikTokVideo[] = [];
  const itemModule = data?.ItemModule ?? {};
  for (const item of Object.values(itemModule) as any[]) {
    if (!item || !item.id) continue;
    const id = String(item.id);
    const vStats = item.stats ?? {};
    const videoMeta = item.video ?? {};
    videos.push({
      id,
      creatorHandle: `@${handle}`,
      creatorName,
      desc: String(item.desc || `${creatorName} (@${handle}) TikTok video`),
      cover: String(videoMeta.cover || videoMeta.originCover || videoMeta.dynamicCover || ""),
      createTime: toNumber(item.createTime),
      views: toNumber(vStats.playCount),
      likes: toNumber(vStats.diggCount),
      comments: toNumber(vStats.commentCount),
      shares: toNumber(vStats.shareCount),
      saves: toNumber(vStats.collectCount),
      duration: toNumber(videoMeta.duration),
      url: `https://www.tiktok.com/@${handle}/video/${id}`,
      embedUrl: `https://www.tiktok.com/player/v1/${id}`,
    });
  }

  return { profile, videos: deduplicateVideos(videos).slice(0, 18) };
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method && req.method !== "GET" && req.method !== "HEAD") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
    return;
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    res.statusCode = 429;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Retry-After", "60");
    res.end(JSON.stringify({ ok: false, error: "Too many requests. Please wait a moment." }));
    return;
  }

  const reqUrl = new URL(req.url || "/api/tiktok", "http://localhost");
  const handle = normalizeHandle(reqUrl.searchParams.get("handle"));
  if (!handle) {
    res.statusCode = 400;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.end(JSON.stringify({ ok: false, error: "Invalid or unverified creator handle" }));
    return;
  }

  const isFresh = reqUrl.searchParams.get("fresh") === "1";
  const cachedEntry = !isFresh ? responseCache.get(handle) : undefined;
  if (cachedEntry && Date.now() < cachedEntry.expiresAt) {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=3600");
    res.end(JSON.stringify({ ...cachedEntry.payload, cached: true }));
    return;
  }

  const meta = VERIFIED_HANDLES[handle];
  const profileUrl = `https://www.tiktok.com/@${handle}`;

  const fallbackProfile: TikTokProfile = {
    uniqueId: handle,
    nickname: meta.name,
    avatar: meta.fallbackAvatar,
    bio: meta.bio,
    verified: false,
    following: 0,
    followers: 0,
    likes: 0,
    videos: 0,
    profileUrl,
  };

  let profile: TikTokProfile = { ...fallbackProfile };
  let videos: TikTokVideo[] = [];
  let source: TikTokApiPayload["source"] = "fallback";

  // 1. Primary: TikTok public profile HTML hydration JSON
  try {
    const response = await fetchWithTimeout(
      profileUrl,
      {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
          "Cache-Control": "no-cache",
        },
      },
      7500
    );

    if (response.ok) {
      const html = await response.text();
      const universal = extractJsonBlock(html, "__UNIVERSAL_DATA_FOR_REHYDRATION__");
      const sigi = universal ? null : extractJsonBlock(html, "SIGI_STATE");

      const parsed = universal
        ? parseFromUniversalData(universal, handle, meta.name)
        : sigi
          ? parseFromSigiState(sigi, handle, meta.name)
          : { profile: null, videos: [] };

      if (parsed.profile) {
        const rawAvatar = parsed.profile.avatar || extractMetaOgImage(html);
        profile = {
          ...fallbackProfile,
          ...parsed.profile,
          avatar: rawAvatar ? proxyTikTokImage(rawAvatar) : fallbackProfile.avatar,
          bio: parsed.profile.bio || fallbackProfile.bio,
        };
        source = "live";
      } else {
        const ogImg = extractMetaOgImage(html);
        if (ogImg) {
          profile.avatar = proxyTikTokImage(ogImg);
        }
      }
      if (parsed.videos.length > 0) {
        videos = parsed.videos.map((v) => ({
          ...v,
          cover: v.cover ? proxyTikTokImage(v.cover) : "",
        }));
        source = "live";
      }
    }
  } catch {
    // Fall through to embed / TikWM / oEmbed fallbacks
  }

  // 2. Secondary: TikTok embed page + oEmbed per video
  if (videos.length === 0) {
    try {
      const embedRes = await fetchWithTimeout(
        `https://www.tiktok.com/embed/@${handle}`,
        {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
          },
        },
        7000
      );

      if (embedRes.ok) {
        const embedHtml = await embedRes.text();
        const universalEmbed = extractJsonBlock(embedHtml, "__UNIVERSAL_DATA_FOR_REHYDRATION__");
        const nextEmbed = extractJsonBlock(embedHtml, "__NEXT_DATA__");

        if (universalEmbed) {
          const parsedEmbed = parseFromUniversalData(universalEmbed, handle, meta.name);
          if (parsedEmbed.videos.length > 0) {
            videos = parsedEmbed.videos.map((v) => ({
              ...v,
              cover: v.cover ? proxyTikTokImage(v.cover) : "",
            }));
          }
        }

        if (videos.length === 0 && nextEmbed) {
          const videoList =
            nextEmbed?.props?.pageProps?.videoList ||
            nextEmbed?.props?.pageProps?.userInfo?.videoList;
          if (Array.isArray(videoList) && videoList.length > 0) {
            videos = deduplicateVideos(
              videoList.slice(0, 18).map((item: any) => {
                const id = String(item.id || item.videoId || "");
                const rawCover = String(item.cover || item.originCover || item.video?.cover || "");
                return {
                  id,
                  creatorHandle: `@${handle}`,
                  creatorName: meta.name,
                  desc: String(item.desc || item.title || `${meta.name} (@${handle}) TikTok video`),
                  cover: rawCover ? proxyTikTokImage(rawCover) : "",
                  createTime: toNumber(item.createTime),
                  views: toNumber(item.stats?.playCount ?? item.playCount),
                  likes: toNumber(item.stats?.diggCount ?? item.diggCount),
                  comments: toNumber(item.stats?.commentCount ?? item.commentCount),
                  shares: toNumber(item.stats?.shareCount ?? item.shareCount),
                  saves: toNumber(item.stats?.collectCount ?? item.collectCount),
                  duration: toNumber(item.video?.duration ?? item.duration),
                  url: `https://www.tiktok.com/@${handle}/video/${id}`,
                  embedUrl: `https://www.tiktok.com/player/v1/${id}`,
                };
              })
            );
          }
        }

        if (videos.length === 0) {
          const idMatches = new Set<string>();
          const regex = new RegExp(`(?:/video/|embed/v2/|"videoId":"|"id":")(\\d{18,20})`, "g");
          let m: RegExpExecArray | null;
          while ((m = regex.exec(embedHtml)) !== null && idMatches.size < 18) {
            if (m[1]) idMatches.add(m[1]);
          }

          if (idMatches.size > 0) {
            const oembedResults = await Promise.all(
              Array.from(idMatches).map(async (id) => {
                const videoUrl = `https://www.tiktok.com/@${handle}/video/${id}`;
                try {
                  const oe = await fetchWithTimeout(
                    `https://www.tiktok.com/oembed?url=${encodeURIComponent(videoUrl)}`,
                    { headers: { "User-Agent": "Mozilla/5.0" } },
                    4500
                  );
                  if (oe.ok) {
                    const data = (await oe.json()) as Record<string, any>;
                    const rawThumb = String(data.thumbnail_url || "");
                    return {
                      id,
                      creatorHandle: `@${handle}`,
                      creatorName: meta.name,
                      desc: String(data.title || `${meta.name} (@${handle}) TikTok video`),
                      cover: rawThumb ? proxyTikTokImage(rawThumb) : "",
                      createTime: 0,
                      views: 0,
                      likes: 0,
                      comments: 0,
                      shares: 0,
                      saves: 0,
                      duration: 0,
                      url: videoUrl,
                      embedUrl: `https://www.tiktok.com/player/v1/${id}`,
                    } satisfies TikTokVideo;
                  }
                } catch {
                  // Ignore individual oEmbed failure
                }
                return {
                  id,
                  creatorHandle: `@${handle}`,
                  creatorName: meta.name,
                  desc: `${meta.name} (@${handle}) TikTok video`,
                  cover: "",
                  createTime: 0,
                  views: 0,
                  likes: 0,
                  comments: 0,
                  shares: 0,
                  saves: 0,
                  duration: 0,
                  url: videoUrl,
                  embedUrl: `https://www.tiktok.com/player/v1/${id}`,
                } satisfies TikTokVideo;
              })
            );
            videos = deduplicateVideos(oembedResults);
          }
        }
      }
    } catch {
      // Ignore embed fallback errors
    }
  }

  // 3. Tertiary: TikWM public API fallback (with timeouts)
  if (source === "fallback" || videos.length === 0) {
    try {
      const [infoRes, postsRes] = await Promise.all([
        fetchWithTimeout(
          `https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(handle)}`,
          { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } },
          6500
        ),
        fetchWithTimeout(
          `https://www.tikwm.com/api/user/posts?unique_id=${encodeURIComponent(handle)}&count=18`,
          { headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" } },
          6500
        ),
      ]);

      if (infoRes.ok) {
        const infoJson = (await infoRes.json()) as Record<string, any>;
        const u = infoJson?.data?.user;
        const s = infoJson?.data?.stats;
        if (u) {
          const rawAvatar = String(u.avatarLarger || u.avatarMedium || u.avatarThumb || "");
          profile = {
            ...fallbackProfile,
            uniqueId: String(u.uniqueId || handle),
            nickname: String(u.nickname || profile.nickname),
            avatar: rawAvatar ? proxyTikTokImage(rawAvatar) : profile.avatar,
            bio: String(u.signature || profile.bio),
            verified: Boolean(u.verified),
            following: toNumber(s?.followingCount),
            followers: toNumber(s?.followerCount),
            likes: toNumber(s?.heartCount ?? s?.heart),
            videos: toNumber(s?.videoCount),
            profileUrl,
          };
          source = "live";
        }
      }

      if (postsRes.ok) {
        const postsJson = (await postsRes.json()) as Record<string, any>;
        const list = postsJson?.data?.videos;
        if (Array.isArray(list) && list.length > 0) {
          videos = deduplicateVideos(
            list.slice(0, 18).map((item: any) => {
              const id = String(item.video_id || item.id || "");
              const rawCover = String(item.cover || item.origin_cover || "");
              return {
                id,
                creatorHandle: `@${handle}`,
                creatorName: profile.nickname || meta.name,
                desc: String(item.title || `${meta.name} (@${handle}) TikTok video`),
                cover: rawCover ? proxyTikTokImage(rawCover) : "",
                createTime: toNumber(item.create_time),
                views: toNumber(item.play_count),
                likes: toNumber(item.digg_count),
                comments: toNumber(item.comment_count),
                shares: toNumber(item.share_count),
                saves: toNumber(item.collect_count),
                duration: toNumber(item.duration),
                url: `https://www.tiktok.com/@${handle}/video/${id}`,
                embedUrl: `https://www.tiktok.com/player/v1/${id}`,
              };
            })
          );
          if (videos.length > 0) source = "live";
        }
      }
    } catch {
      // Fall through to oEmbed check
    }
  }

  // 4. Final lightweight oEmbed profile name check
  if (source === "fallback") {
    try {
      const oembedRes = await fetchWithTimeout(
        `https://www.tiktok.com/oembed?url=${encodeURIComponent(profileUrl)}`,
        { headers: { "User-Agent": "Mozilla/5.0" } },
        4500
      );
      if (oembedRes.ok) {
        const oembed = (await oembedRes.json()) as Record<string, any>;
        if (oembed?.author_name) {
          profile.nickname = String(oembed.author_name);
          source = "oembed";
        }
      }
    } catch {
      // Keep fallback
    }
  }

  const payload: TikTokApiPayload = {
    ok: source === "live",
    source,
    fetchedAt: new Date().toISOString(),
    profile,
    videos: deduplicateVideos(videos),
  };

  if (source !== "fallback") {
    responseCache.set(handle, { expiresAt: Date.now() + CACHE_TTL_MS, payload });
  }

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    isFresh ? "no-store" : "public, s-maxage=1800, stale-while-revalidate=3600"
  );
  res.end(JSON.stringify(payload));
}
