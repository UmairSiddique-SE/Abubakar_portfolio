export interface VideoItem {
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

export function formatCount(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(Math.floor(n));
}

export function isValidVideo(v: unknown): v is VideoItem {
  if (!v || typeof v !== "object") return false;
  const item = v as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    /^\d{10,25}$/.test(item.id) &&
    typeof item.url === "string" &&
    item.url.startsWith("https://www.tiktok.com/")
  );
}

export function mergeAndDedupeVideos(lists: VideoItem[][]): VideoItem[] {
  const seen = new Set<string>();
  const merged: VideoItem[] = [];
  for (const list of lists) {
    for (const item of list) {
      if (!isValidVideo(item) || seen.has(item.id)) continue;
      seen.add(item.id);
      merged.push(item);
    }
  }
  return merged;
}

export function sortVideos(videos: VideoItem[], mode: "latest" | "popular"): VideoItem[] {
  const copy = [...videos];
  if (mode === "popular") {
    return copy.sort((a, b) => {
      const scoreA = a.views * 1 + a.likes * 5;
      const scoreB = b.views * 1 + b.likes * 5;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return b.createTime - a.createTime;
    });
  }
  return copy.sort((a, b) => b.createTime - a.createTime);
}

export interface CollabFormInput {
  name: string;
  email: string;
  brand: string;
  type: string;
  message: string;
  website?: string; // honeypot
}

export function validateCollabForm(input: CollabFormInput): string | null {
  if (input.website && input.website.trim().length > 0) {
    return "Invalid submission detected.";
  }
  if (input.name.trim().length < 2) {
    return "Please enter your full name (at least 2 characters).";
  }
  if (input.name.trim().length > 100) {
    return "Name is too long.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    return "Please enter a valid email address so we can reply.";
  }
  if (input.message.trim().length < 10) {
    return "Please share a few details about your proposal (at least 10 characters).";
  }
  if (input.message.trim().length > 2000) {
    return "Proposal message must be under 2,000 characters.";
  }
  return null;
}
