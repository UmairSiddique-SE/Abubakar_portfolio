import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { FAQS, HANDLE, SQUAD, buildWhatsAppMessage, WHATSAPP_URL } from "../src/data.ts";
import {
  formatCount,
  isValidVideo,
  mergeAndDedupeVideos,
  sortVideos,
  validateCollabForm,
  type VideoItem,
} from "../src/utils/validation.ts";
import { deduplicateVideos, normalizeHandle } from "../api/tiktok.ts";
import { isAllowedTikTokImageUrl } from "../api/tiktok-image.ts";

test("WhatsApp contact message is clean and URL has exactly one text parameter", () => {
  const message = buildWhatsAppMessage({
    name: "Hafiz Muhammad Umair Siddique",
    city: "lahore",
    purpose: "shooting",
    message: "Assalamualaikum mahar g kesy ho",
  });
  assert.equal(message, "Assalamualaikum Mahar Squad!\n\nName: Hafiz Muhammad Umair Siddique\nCity: lahore\nPurpose: shooting\nMessage: Assalamualaikum mahar g kesy ho");
  const url = new URL(WHATSAPP_URL + "?text=" + encodeURIComponent(message));
  assert.equal(url.searchParams.getAll("text").length, 1);
  assert.equal(message.includes("get in touch."), false);
});
test("SQUAD configuration has 5 unique members and valid creator pages", () => {
  assert.equal(SQUAD.length, 5);
  assert.equal(HANDLE, "@funnyvelog607");

  const slugs = new Set(SQUAD.map((m) => m.slug));
  const profileSlugs = new Set(SQUAD.map((m) => m.profileSlug));
  assert.equal(slugs.size, 5);
  assert.equal(profileSlugs.size, 5);

  for (const m of SQUAD) {
    const pagePath = path.join(process.cwd(), "public", "creators", m.profileSlug, "index.html");
    assert.equal(fs.existsSync(pagePath), true, `Missing creator page for ${m.profileSlug}`);
  }

  const abdullah = SQUAD.find((m) => m.profileSlug === "mahar-abdullah");
  assert.ok(abdullah);
  assert.equal(abdullah.handle, undefined);
});

test("formatCount formats counts cleanly without inventing data", () => {
  assert.equal(formatCount(0), "—");
  assert.equal(formatCount(-5), "—");
  assert.equal(formatCount(46), "46");
  assert.equal(formatCount(1250), "1.3K");
  assert.equal(formatCount(2_000_000), "2M");
});

test("video validation, deduplication, and sorting work reliably", () => {
  const sampleA: VideoItem = {
    id: "7412345678901234567",
    creatorHandle: "@funnyvelog607",
    creatorName: "Mahar Abubakar",
    desc: "Test 1",
    cover: "",
    createTime: 100,
    views: 500,
    likes: 20,
    comments: 2,
    shares: 1,
    saves: 0,
    duration: 15,
    url: "https://www.tiktok.com/@funnyvelog607/video/7412345678901234567",
    embedUrl: "https://www.tiktok.com/embed/v2/7412345678901234567",
  };
  const sampleB: VideoItem = {
    ...sampleA,
    id: "7412345678901234568",
    createTime: 200,
    views: 1500,
    likes: 100,
    url: "https://www.tiktok.com/@funnyvelog607/video/7412345678901234568",
    embedUrl: "https://www.tiktok.com/embed/v2/7412345678901234568",
  };
  const invalid = { ...sampleA, id: "abc", url: "https://evil.example.com" };

  assert.equal(isValidVideo(sampleA), true);
  assert.equal(isValidVideo(invalid), false);

  const merged = mergeAndDedupeVideos([[sampleA, invalid as VideoItem], [sampleA, sampleB]]);
  assert.equal(merged.length, 2);

  const popular = sortVideos(merged, "popular");
  assert.equal(popular[0].id, sampleB.id);

  const latest = sortVideos(merged, "latest");
  assert.equal(latest[0].id, sampleB.id);
});

test("collab form validation enforces required fields and blocks spam honeypot", () => {
  assert.ok(
    validateCollabForm({
      name: "A",
      email: "a@b.com",
      brand: "",
      type: "Brand Deal",
      message: "Valid proposal message here",
    })
  );
  assert.ok(
    validateCollabForm({
      name: "Ali",
      email: "bad-email",
      brand: "",
      type: "Brand Deal",
      message: "Valid proposal message here",
    })
  );
  assert.ok(
    validateCollabForm({
      name: "Ali",
      email: "ali@brand.com",
      brand: "",
      type: "Brand Deal",
      message: "Valid proposal message here",
      website: "http://spam.example",
    })
  );
  assert.equal(
    validateCollabForm({
      name: "Ali Khan",
      email: "ali@brand.com",
      brand: "Studio",
      type: "Brand Deal",
      message: "We would like to collaborate on a campaign.",
    }),
    null
  );
});

test("API handle allowlist and image proxy SSRF protection", () => {
  assert.equal(normalizeHandle(null), "funnyvelog607");
  assert.equal(normalizeHandle("@Umair70320"), "umair70320");
  assert.equal(normalizeHandle("maharilyas44"), "maharilyas44");
  assert.equal(normalizeHandle("mujtabahadii416"), "mujtabahadii416");
  assert.equal(normalizeHandle("random_user"), null);
  assert.equal(normalizeHandle("../etc/passwd"), null);

  assert.equal(
    deduplicateVideos([
      {
        id: "7412345678901234567",
        creatorHandle: "@funnyvelog607",
        creatorName: "Mahar Abubakar",
        desc: "A",
        cover: "",
        createTime: 0,
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        duration: 0,
        url: "https://www.tiktok.com/@funnyvelog607/video/7412345678901234567",
        embedUrl: "https://www.tiktok.com/embed/v2/7412345678901234567",
      },
      {
        id: "7412345678901234567",
        creatorHandle: "@funnyvelog607",
        creatorName: "Mahar Abubakar",
        desc: "Dup",
        cover: "",
        createTime: 0,
        views: 0,
        likes: 0,
        comments: 0,
        shares: 0,
        saves: 0,
        duration: 0,
        url: "https://www.tiktok.com/@funnyvelog607/video/7412345678901234567",
        embedUrl: "https://www.tiktok.com/embed/v2/7412345678901234567",
      },
    ]).length,
    1
  );

  assert.ok(isAllowedTikTokImageUrl("https://p16-sign-sg.tiktokcdn.com/avatar.jpeg"));
  assert.equal(isAllowedTikTokImageUrl("http://p16-sign-sg.tiktokcdn.com/avatar.jpeg"), null);
  assert.equal(isAllowedTikTokImageUrl("https://user:pass@tiktokcdn.com/a.jpg"), null);
  assert.equal(isAllowedTikTokImageUrl("https://169.254.169.254/latest/meta-data"), null);
});

test("SEO files: single Google verification tag, valid sitemap & robots.txt, FAQs populated", () => {
  const indexHtml = fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8");
  const verificationMatches = indexHtml.match(/name="google-site-verification"/g) || [];
  assert.equal(verificationMatches.length, 1);
  assert.ok(indexHtml.includes("D85c7FMYkuf61YkpDtafyVYobRPdB2hR4Cm24iEPKrg"));

  const sitemap = fs.readFileSync(path.join(process.cwd(), "public", "sitemap.xml"), "utf8");
  assert.ok(sitemap.includes("https://mahar-abubakar.vercel.app/"));
  for (const m of SQUAD) {
    assert.ok(sitemap.includes(`https://mahar-abubakar.vercel.app/creators/${m.profileSlug}/`));
  }

  const robots = fs.readFileSync(path.join(process.cwd(), "public", "robots.txt"), "utf8");
  assert.ok(robots.includes("Sitemap: https://mahar-abubakar.vercel.app/sitemap.xml"));
  assert.ok(FAQS.length >= 4);

  assert.ok(indexHtml.includes("https://mahar-abubakar.vercel.app/images/og-preview.jpg"));
  const ogImgPath = path.join(process.cwd(), "public", "images", "og-preview.jpg");
  assert.equal(fs.existsSync(ogImgPath), true);
  assert.ok(fs.statSync(ogImgPath).size < 300 * 1024, "og-preview.jpg must be under 300 KB for WhatsApp previews");
});
