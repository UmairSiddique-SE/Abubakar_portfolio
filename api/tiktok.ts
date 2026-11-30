import type { IncomingMessage, ServerResponse } from "node:http";

const HANDLE = "funnyvelog607";
const PROFILE_URL = `https://www.tiktok.com/@${HANDLE}`;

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
  profile: TikTokProfile;
  videos: TikTokVideo[];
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

function parseFromUniversalData(data: Record<string, any>): {
  profile: Partial<TikTokProfile> | null;
  videos: TikTokVideo[];
} {
  const defaultScope = data?.__DEFAULT_SCOPE__ ?? data;
  const userDetail = defaultScope?.["webapp.user-detail"] ?? defaultScope?.userDetail;
  const userInfo = userDetail?.userInfo;
  const user = userInfo?.user;
  const stats = userInfo?.stats ?? userInfo?.statsV2;

  let profile: Partial<TikTokProfile> | null = null;
  if (user) {
    profile = {
      uniqueId: String(user.uniqueId || HANDLE),
      nickname: String(user.nickname || "Mahar Abubakar"),
      avatar: String(user.avatarLarger || user.avatarMedium || user.avatarThumb || ""),
      bio: String(user.signature || ""),
      verified: Boolean(user.verified),
      following: toNumber(stats?.followingCount),
      followers: toNumber(stats?.followerCount),
      likes: toNumber(stats?.heartCount ?? stats?.heart),
      videos: toNumber(stats?.videoCount),
      profileUrl: PROFILE_URL,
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
      desc: String(item.desc || `Mahar Abubakar (@${HANDLE}) TikTok video`),
      cover: String(
        videoMeta.cover || videoMeta.originCover || videoMeta.dynamicCover || ""
      ),
      createTime: toNumber(item.createTime),
      views: toNumber(vStats.playCount),
      likes: toNumber(vStats.diggCount),
      comments: toNumber(vStats.commentCount),
      shares: toNumber(vStats.shareCount),
      saves: toNumber(vStats.collectCount),
      duration: toNumber(videoMeta.duration),
      url: `https://www.tiktok.com/@${HANDLE}/video/${id}`,
      embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
    });
  }

  return { profile, videos: videos.slice(0, 12) };
}

function parseFromSigiState(data: Record<string, any>): {
  profile: Partial<TikTokProfile> | null;
  videos: TikTokVideo[];
} {
  const userModule = data?.UserModule;
  const users = userModule?.users ?? {};
  const statsMap = userModule?.stats ?? {};
  const user = users[HANDLE] ?? Object.values(users)[0] as Record<string, any> | undefined;
  const stats = (user?.uniqueId && statsMap[user.uniqueId]) || statsMap[HANDLE] || Object.values(statsMap)[0] as Record<string, any> | undefined;

  let profile: Partial<TikTokProfile> | null = null;
  if (user) {
    profile = {
      uniqueId: String(user.uniqueId || HANDLE),
      nickname: String(user.nickname || "Mahar Abubakar"),
      avatar: String(user.avatarLarger || user.avatarMedium || user.avatarThumb || ""),
      bio: String(user.signature || ""),
      verified: Boolean(user.verified),
      following: toNumber(stats?.followingCount),
      followers: toNumber(stats?.followerCount),
      likes: toNumber(stats?.heartCount ?? stats?.heart),
      videos: toNumber(stats?.videoCount),
      profileUrl: PROFILE_URL,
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
      desc: String(item.desc || `Mahar Abubakar (@${HANDLE}) TikTok video`),
      cover: String(videoMeta.cover || videoMeta.originCover || videoMeta.dynamicCover || ""),
      createTime: toNumber(item.createTime),
      views: toNumber(vStats.playCount),
      likes: toNumber(vStats.diggCount),
      comments: toNumber(vStats.commentCount),
      shares: toNumber(vStats.shareCount),
      saves: toNumber(vStats.collectCount),
      duration: toNumber(videoMeta.duration),
      url: `https://www.tiktok.com/@${HANDLE}/video/${id}`,
      embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
    });
  }

  return { profile, videos: videos.slice(0, 12) };
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const url = new URL(req.url || "/api/tiktok", "http://localhost");
  const isFresh = url.searchParams.get("fresh") === "1";

  const fallbackProfile: TikTokProfile = {
    uniqueId: HANDLE,
    nickname: "Mahar Abubakar",
    avatar: "/images/tiktok-avatar.jpg",
    bio: "funny 🤣😆 videos · Punjab, Pakistan",
    verified: false,
    following: 0,
    followers: 0,
    likes: 0,
    videos: 0,
    profileUrl: PROFILE_URL,
  };

  let profile: TikTokProfile = { ...fallbackProfile };
  let videos: TikTokVideo[] = [];
  let source: TikTokApiPayload["source"] = "fallback";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    const response = await fetch(PROFILE_URL, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
      },
    });
    clearTimeout(timer);

    if (response.ok) {
      const html = await response.text();
      const universal = extractJsonBlock(html, "__UNIVERSAL_DATA_FOR_REHYDRATION__");
      const sigi = universal ? null : extractJsonBlock(html, "SIGI_STATE");

      const parsed = universal
        ? parseFromUniversalData(universal)
        : sigi
          ? parseFromSigiState(sigi)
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
    // Fall through to oEmbed check
  }

  if (videos.length === 0) {
    try {
      const embedRes = await fetch(`https://www.tiktok.com/embed/@${HANDLE}`, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });

      if (embedRes.ok) {
        const embedHtml = await embedRes.text();
        const universalEmbed = extractJsonBlock(embedHtml, "__UNIVERSAL_DATA_FOR_REHYDRATION__");
        const nextEmbed = extractJsonBlock(embedHtml, "__NEXT_DATA__");
        if (universalEmbed) {
          const parsedEmbed = parseFromUniversalData(universalEmbed);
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
            videos = videoList.slice(0, 12).map((item: any) => {
              const id = String(item.id || item.videoId || "");
              const rawCover = String(item.cover || item.originCover || item.video?.cover || "");
              return {
                id,
                desc: String(item.desc || item.title || `Mahar Abubakar (@${HANDLE}) TikTok video`),
                cover: rawCover ? proxyTikTokImage(rawCover) : "",
                createTime: toNumber(item.createTime),
                views: toNumber(item.stats?.playCount ?? item.playCount),
                likes: toNumber(item.stats?.diggCount ?? item.diggCount),
                comments: toNumber(item.stats?.commentCount ?? item.commentCount),
                shares: toNumber(item.stats?.shareCount ?? item.shareCount),
                saves: toNumber(item.stats?.collectCount ?? item.collectCount),
                duration: toNumber(item.video?.duration ?? item.duration),
                url: `https://www.tiktok.com/@${HANDLE}/video/${id}`,
                embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
              };
            }).filter((v) => Boolean(v.id));
          }
        }

        if (videos.length === 0) {
          const idMatches = new Set<string>();
          const regex = new RegExp(`(?:/video/|embed/v2/|\"videoId\":\"|\"id\":\")(\\d{18,20})`, "g");
          let m: RegExpExecArray | null;
          while ((m = regex.exec(embedHtml)) !== null && idMatches.size < 9) {
            if (m[1]) idMatches.add(m[1]);
          }

          if (idMatches.size > 0) {
            const oembedResults = await Promise.all(
              Array.from(idMatches).map(async (id) => {
                const videoUrl = `https://www.tiktok.com/@${HANDLE}/video/${id}`;
                try {
                  const oe = await fetch(
                    `https://www.tiktok.com/oembed?url=${encodeURIComponent(videoUrl)}`,
                    { headers: { "User-Agent": "Mozilla/5.0" } }
                  );
                  if (oe.ok) {
                    const data = (await oe.json()) as Record<string, any>;
                    const rawThumb = String(data.thumbnail_url || "");
                    return {
                      id,
                      desc: String(data.title || `Mahar Abubakar (@${HANDLE}) TikTok video`),
                      cover: rawThumb ? proxyTikTokImage(rawThumb) : "",
                      createTime: 0,
                      views: 0,
                      likes: 0,
                      comments: 0,
                      shares: 0,
                      saves: 0,
                      duration: 0,
                      url: videoUrl,
                      embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
                    } satisfies TikTokVideo;
                  }
                } catch {
                  // Ignore individual oembed failure
                }
                return {
                  id,
                  desc: `Mahar Abubakar (@${HANDLE}) TikTok video`,
                  cover: "",
                  createTime: 0,
                  views: 0,
                  likes: 0,
                  comments: 0,
                  shares: 0,
                  saves: 0,
                  duration: 0,
                  url: videoUrl,
                  embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
                } satisfies TikTokVideo;
              })
            );
            videos = oembedResults;
          }
        }
      }
    } catch {
      // Ignore embed fallback errors
    }
  }

  if (source === "fallback" || videos.length === 0) {
    try {
      const [infoRes, postsRes] = await Promise.all([
        fetch(`https://www.tikwm.com/api/user/info?unique_id=${encodeURIComponent(HANDLE)}`, {
          headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
        }),
        fetch(`https://www.tikwm.com/api/user/posts?unique_id=${encodeURIComponent(HANDLE)}&count=12`, {
          headers: { Accept: "application/json", "User-Agent": "Mozilla/5.0" },
        }),
      ]);

      if (infoRes.ok) {
        const infoJson = (await infoRes.json()) as Record<string, any>;
        const u = infoJson?.data?.user;
        const s = infoJson?.data?.stats;
        if (u) {
          const rawAvatar = String(u.avatarLarger || u.avatarMedium || u.avatarThumb || "");
          profile = {
            ...fallbackProfile,
            uniqueId: String(u.uniqueId || HANDLE),
            nickname: String(u.nickname || profile.nickname),
            avatar: rawAvatar ? proxyTikTokImage(rawAvatar) : profile.avatar,
            bio: String(u.signature || profile.bio),
            verified: Boolean(u.verified),
            following: toNumber(s?.followingCount),
            followers: toNumber(s?.followerCount),
            likes: toNumber(s?.heartCount ?? s?.heart),
            videos: toNumber(s?.videoCount),
            profileUrl: PROFILE_URL,
          };
          source = "live";
        }
      }

      if (postsRes.ok) {
        const postsJson = (await postsRes.json()) as Record<string, any>;
        const list = postsJson?.data?.videos;
        if (Array.isArray(list) && list.length > 0) {
          videos = list.slice(0, 12).map((item: any) => {
            const id = String(item.video_id || item.id || "");
            const rawCover = String(item.cover || item.origin_cover || "");
            return {
              id,
              desc: String(item.title || `Mahar Abubakar (@${HANDLE}) TikTok video`),
              cover: rawCover ? proxyTikTokImage(rawCover) : "",
              createTime: toNumber(item.create_time),
              views: toNumber(item.play_count),
              likes: toNumber(item.digg_count),
              comments: toNumber(item.comment_count),
              shares: toNumber(item.share_count),
              saves: toNumber(item.collect_count),
              duration: toNumber(item.duration),
              url: `https://www.tiktok.com/@${HANDLE}/video/${id}`,
              embedUrl: `https://www.tiktok.com/embed/v2/${id}`,
            };
          }).filter((v) => Boolean(v.id));
          if (videos.length > 0) source = "live";
        }
      }
    } catch {
      // Fall through to oEmbed check
    }
  }

  if (source === "fallback") {
    try {
      const oembedRes = await fetch(
        `https://www.tiktok.com/oembed?url=${encodeURIComponent(PROFILE_URL)}`,
        {
          headers: { "User-Agent": "Mozilla/5.0" },
        }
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
    videos,
  };

  res.statusCode = 200;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    isFresh ? "no-store" : "public, s-maxage=1800, stale-while-revalidate=3600"
  );
  res.end(JSON.stringify(payload));
}
