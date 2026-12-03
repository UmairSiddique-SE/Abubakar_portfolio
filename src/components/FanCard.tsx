import { useCallback, useEffect, useRef, useState } from "react";
import { HANDLE, SOCIALS } from "../data";
import { loadJSON, saveJSON, toast, useScrollLock } from "../hooks";
import {
  CameraIcon,
  CheckIcon,
  CopyIcon,
  CrownIcon,
  FlameIcon,
  MapPinIcon,
  ScissorsIcon,
  TikTokIcon,
  XIcon,
} from "./Icons";

type Card = { name: string; city: string; vibe: string; code: string; since: string };

interface CardSkin {
  name: string;
  bg: [string, string, string];
  text: string;
  muted: string;
  accent: string;
  secondary: string;
  border: string;
  barcodeColor: string;
}

const SKINS: CardSkin[] = [
  {
    name: "Midnight Gold",
    bg: ["#111118", "#1b1924", "#261f16"],
    text: "#f5f0e8",
    muted: "#b7b0a6",
    accent: "#d4af5a",
    secondary: "#f0d794",
    border: "rgba(212,175,90,0.45)",
    barcodeColor: "#d4af5a",
  },
  {
    name: "Champagne Ivory",
    bg: ["#faf7f2", "#f3ece0", "#ebe0cc"],
    text: "#181615",
    muted: "#5c564e",
    accent: "#9e7422",
    secondary: "#c81e4b",
    border: "rgba(158,116,34,0.45)",
    barcodeColor: "#9e7422",
  },
  {
    name: "Royal Emerald",
    bg: ["#081612", "#0c241d", "#132e26"],
    text: "#f3f7f4",
    muted: "#a9c2b7",
    accent: "#43b581",
    secondary: "#d4af5a",
    border: "rgba(67,181,129,0.45)",
    barcodeColor: "#43b581",
  },
  {
    name: "Crimson Velvet",
    bg: ["#1a0b12", "#29101c", "#18121f"],
    text: "#f8f1f4",
    muted: "#c6b2bc",
    accent: "#e1305c",
    secondary: "#d4af5a",
    border: "rgba(225,48,92,0.45)",
    barcodeColor: "#e1305c",
  },
];

const VIBES = [
  "Comedy Skits",
  "Desi Vlogs",
  "Trends & Hooks",
  "Behind the Scenes",
  "Reactions",
];

function makeCode() {
  return `MA-${String(Date.now()).slice(-4)}`;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function barcodeWidths(name: string): number[] {
  const src = name.length ? name : "FUNNYVLOG";
  return Array.from({ length: 24 }, (_, i) => 2 + ((src.charCodeAt(i % src.length) * (i + 3)) % 7));
}

function hexAlpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

function loadImageElement(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCroppedRoundedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  size: number,
  radius: number,
  borderColor: string,
  borderWidth: number
) {
  const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const drawX = x + (size - drawW) / 2;
  const drawY = y + (size - drawH) / 2;

  ctx.save();
  roundRect(ctx, x, y, size, size, radius);
  ctx.clip();
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();

  ctx.strokeStyle = borderColor;
  ctx.lineWidth = borderWidth;
  roundRect(ctx, x, y, size, size, radius);
  ctx.stroke();
}

/* ─── Interactive Photo Crop Modal ─── */
function ImageCropModal({
  src,
  onCancel,
  onApply,
}: {
  src: string | null;
  onCancel: () => void;
  onApply: (croppedDataUrl: string) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const [zoom, setZoom] = useState(1.1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);

  useScrollLock(Boolean(src));

  const renderPreview = useCallback(() => {
    const cv = canvasRef.current;
    const img = imgRef.current;
    if (!cv || !img) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const S = cv.width;
    ctx.clearRect(0, 0, S, S);
    ctx.fillStyle = "#111118";
    ctx.fillRect(0, 0, S, S);

    const baseScale = Math.max(S / img.naturalWidth, S / img.naturalHeight);
    const scale = baseScale * zoom;
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const maxOffsetX = Math.max(0, (w - S) / 2);
    const maxOffsetY = Math.max(0, (h - S) / 2);
    const clampedX = Math.max(-maxOffsetX, Math.min(maxOffsetX, offset.x));
    const clampedY = Math.max(-maxOffsetY, Math.min(maxOffsetY, offset.y));
    const drawX = (S - w) / 2 + clampedX;
    const drawY = (S - h) / 2 + clampedY;

    ctx.drawImage(img, drawX, drawY, w, h);
  }, [zoom, offset]);

  useEffect(() => {
    if (!src) {
      imgRef.current = null;
      setReady(false);
      return;
    }
    setZoom(1.1);
    setOffset({ x: 0, y: 0 });
    let cancelled = false;
    void loadImageElement(src).then((img) => {
      if (cancelled || !img) return;
      imgRef.current = img;
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  useEffect(() => {
    if (ready) renderPreview();
  }, [ready, renderPreview]);

  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [src, onCancel]);

  if (!src) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active || !imgRef.current || !canvasRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    dragRef.current = { active: true, x: e.clientX, y: e.clientY };

    const S = canvasRef.current.width;
    const baseScale = Math.max(S / imgRef.current.naturalWidth, S / imgRef.current.naturalHeight);
    const scale = baseScale * zoom;
    const maxOffsetX = Math.max(0, (imgRef.current.naturalWidth * scale - S) / 2);
    const maxOffsetY = Math.max(0, (imgRef.current.naturalHeight * scale - S) / 2);

    setOffset((prev) => ({
      x: Math.max(-maxOffsetX, Math.min(maxOffsetX, prev.x + dx)),
      y: Math.max(-maxOffsetY, Math.min(maxOffsetY, prev.y + dy)),
    }));
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const applyCrop = () => {
    const img = imgRef.current;
    const previewCv = canvasRef.current;
    if (!img || !previewCv) return;

    const OUT = 360;
    const outCv = document.createElement("canvas");
    outCv.width = OUT;
    outCv.height = OUT;
    const ctx = outCv.getContext("2d");
    if (!ctx) return;

    const previewS = previewCv.width;
    const ratio = OUT / previewS;
    const baseScale = Math.max(OUT / img.naturalWidth, OUT / img.naturalHeight);
    const scale = baseScale * zoom;
    const w = img.naturalWidth * scale;
    const h = img.naturalHeight * scale;
    const maxOffsetX = Math.max(0, (w - OUT) / 2);
    const maxOffsetY = Math.max(0, (h - OUT) / 2);
    const ox = Math.max(-maxOffsetX, Math.min(maxOffsetX, offset.x * ratio));
    const oy = Math.max(-maxOffsetY, Math.min(maxOffsetY, offset.y * ratio));

    ctx.drawImage(img, (OUT - w) / 2 + ox, (OUT - h) / 2 + oy, w, h);
    onApply(outCv.toDataURL("image/jpeg", 0.9));
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Crop your photo"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-edge bg-panel p-5 shadow-2xl sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-edge pb-3">
          <div className="flex items-center gap-2">
            <ScissorsIcon className="h-4 w-4 text-gold" />
            <h3 className="font-display text-xl font-bold text-cream">Crop Your Photo</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop modal"
            className="grid h-8 w-8 place-items-center rounded-lg border border-edge text-fog hover:border-gold hover:text-gold"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-xs text-fog">
          Photo ko drag karein aur zoom slider se adjust karke card par set karein.
        </p>

        <div className="relative mx-auto mt-4 aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl border-2 border-gold/60 bg-coal touch-none">
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-full w-full cursor-grab active:cursor-grabbing"
          />
          <div
            className="pointer-events-none absolute inset-3 rounded-2xl border border-dashed border-white/45"
            aria-hidden="true"
          />
        </div>

        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-fog">
            <span>Zoom</span>
            <span className="font-mono text-gold">{zoom.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom photo"
            className="w-full accent-[#d4af5a]"
          />
        </div>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setZoom(1.1);
              setOffset({ x: 0, y: 0 });
            }}
            className="rounded-xl border border-edge px-3.5 py-2.5 text-xs font-semibold text-fog hover:border-gold hover:text-cream"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-edge px-4 py-2.5 text-xs font-semibold text-fog hover:text-cream"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={applyCrop}
            disabled={!ready}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-tik px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 disabled:opacity-50"
          >
            <CheckIcon className="h-4 w-4" /> Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}

async function drawCardCanvas(
  card: Card,
  skin: CardSkin,
  userPhoto: string | null
): Promise<HTMLCanvasElement> {
  const W = 1000;
  const H = 625;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");

  try {
    await (document as Document & { fonts?: FontFaceSet }).fonts?.ready;
  } catch {
    /* fallback fonts */
  }

  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, skin.bg[0]);
  bg.addColorStop(0.55, skin.bg[1]);
  bg.addColorStop(1, skin.bg[2]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow1 = ctx.createRadialGradient(140, 90, 0, 140, 90, 400);
  glow1.addColorStop(0, hexAlpha(skin.accent, 0.2));
  glow1.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(880, 540, 0, 880, 540, 420);
  glow2.addColorStop(0, hexAlpha(skin.secondary, 0.16));
  glow2.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Subtle dot grid
  ctx.fillStyle = hexAlpha(skin.accent, 0.08);
  for (let x = 36; x < W; x += 36) {
    for (let y = 36; y < H; y += 36) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // Frame border
  const border = ctx.createLinearGradient(0, 0, W, H);
  border.addColorStop(0, skin.accent);
  border.addColorStop(0.5, skin.secondary);
  border.addColorStop(1, skin.accent);
  ctx.strokeStyle = border;
  ctx.lineWidth = 5;
  roundRect(ctx, 16, 16, W - 32, H - 32, 32);
  ctx.stroke();

  ctx.strokeStyle = hexAlpha(skin.accent, 0.24);
  ctx.lineWidth = 1.5;
  roundRect(ctx, 28, 28, W - 56, H - 56, 24);
  ctx.stroke();

  // LEFT SIDE: Mahar Abubakar photo beside "FUNNY VLOG"
  const [creatorImg, userImg] = await Promise.all([
    loadImageElement("/images/abubakar-hero.jpg"),
    userPhoto ? loadImageElement(userPhoto) : Promise.resolve(null),
  ]);

  if (creatorImg) {
    drawCroppedRoundedImage(ctx, creatorImg, 64, 58, 118, 24, skin.accent, 4);
  }

  ctx.fillStyle = skin.text;
  ctx.font = '700 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText("FUNNY VLOG", 204, 96);

  ctx.fillStyle = skin.accent;
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`MAHAR ABUBAKAR · ${HANDLE}`, 204, 126);

  ctx.fillStyle = hexAlpha(skin.accent, 0.14);
  roundRect(ctx, 204, 142, 212, 36, 18);
  ctx.fill();
  ctx.strokeStyle = hexAlpha(skin.accent, 0.55);
  ctx.lineWidth = 1.5;
  roundRect(ctx, 204, 142, 212, 36, 18);
  ctx.stroke();
  ctx.fillStyle = skin.accent;
  ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText("OFFICIAL FAN CARD", 232, 165);

  // RIGHT SIDE: User uploaded cropped photo (or monogram placeholder)
  if (userImg) {
    drawCroppedRoundedImage(ctx, userImg, W - 266, 52, 210, 32, skin.accent, 4);
  } else {
    ctx.fillStyle = hexAlpha(skin.accent, 0.12);
    roundRect(ctx, W - 266, 52, 210, 210, 32);
    ctx.fill();
    ctx.strokeStyle = hexAlpha(skin.accent, 0.45);
    ctx.lineWidth = 2;
    roundRect(ctx, W - 266, 52, 210, 210, 32);
    ctx.stroke();
    ctx.fillStyle = skin.accent;
    ctx.font = '700 68px "Cormorant Garamond", Georgia, serif';
    const initial = (card.name.trim()[0] || "M").toUpperCase();
    const tw = ctx.measureText(initial).width;
    ctx.fillText(initial, W - 161 - tw / 2, 178);
  }

  // Member name
  let size = 74;
  const displayName = card.name.toUpperCase();
  ctx.font = `700 ${size}px "Cormorant Garamond", Georgia, serif`;
  while (ctx.measureText(displayName).width > W - 300 && size > 32) {
    size -= 4;
    ctx.font = `700 ${size}px "Cormorant Garamond", Georgia, serif`;
  }
  ctx.fillStyle = skin.text;
  ctx.fillText(displayName, 64, 306);

  // Location & vibe
  ctx.fillStyle = skin.muted;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Location: ${card.city || "Pakistan"}`, 64, 356);
  ctx.fillStyle = skin.accent;
  ctx.fillText(`Favourite Vibe: ${card.vibe}`, 64, 396);

  // Divider
  ctx.strokeStyle = hexAlpha(skin.accent, 0.25);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(64, 438);
  ctx.lineTo(W - 64, 438);
  ctx.stroke();

  // Footer details
  ctx.fillStyle = skin.accent;
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(HANDLE, 64, 488);
  ctx.fillStyle = skin.text;
  ctx.fillText(card.code, 64, 524);
  ctx.fillStyle = skin.muted;
  ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Member since ${card.since}`, 64, 556);

  // Barcode
  let bx = W - 290;
  ctx.fillStyle = hexAlpha(skin.barcodeColor, 0.85);
  barcodeWidths(card.name).forEach((w, i) => {
    if (i % 2 === 0) ctx.fillRect(bx, 472, w, 72);
    bx += w + 4;
  });

  return cv;
}

export default function FanCard() {
  const saved = loadJSON<Card | null>("ma-fan-card", null);
  const [name, setName] = useState(saved?.name ?? "");
  const [city, setCity] = useState(saved?.city ?? "");
  const [vibe, setVibe] = useState(saved?.vibe ?? VIBES[0]);
  const [skinIndex, setSkinIndex] = useState<number>(() => {
    const idx = loadJSON<number>("ma-card-skin", 0);
    return idx >= 0 && idx < SKINS.length ? idx : 0;
  });
  const [userPhoto, setUserPhoto] = useState<string | null>(() => loadJSON<string | null>("ma-fan-photo", null));
  const [rawPhoto, setRawPhoto] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [card, setCard] = useState<Card | null>(saved);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (card) saveJSON("ma-fan-card", card);
  }, [card]);

  useEffect(() => {
    saveJSON("ma-card-skin", skinIndex);
  }, [skinIndex]);

  useEffect(() => {
    saveJSON("ma-fan-photo", userPhoto);
  }, [userPhoto]);

  const skin = SKINS[skinIndex];
  const valid = name.trim().length >= 2;
  const preview: Card = {
    name: name.trim() || "Aap ka Naam",
    city: city.trim() || "Pakistan",
    vibe,
    code: card?.code ?? "MA-••••",
    since: card?.since ?? "Today",
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast("Sirf image file (JPG, PNG, WEBP) select karein.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setRawPhoto(reader.result);
        setCropSrc(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateAndDownload = async () => {
    if (!valid) return;
    const generated: Card = {
      name: name.trim(),
      city: city.trim() || "Pakistan",
      vibe,
      code: card?.code ?? makeCode(),
      since:
        card?.since ??
        new Date().toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }),
    };
    setCard(generated);
    setBusy(true);
    try {
      const cv = await drawCardCanvas(generated, skin, userPhoto);
      await new Promise<void>((resolve) => {
        cv.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `funny-vlog-card-${generated.code}.png`;
            a.click();
            window.setTimeout(() => URL.revokeObjectURL(url), 4000);
            toast("Funny Vlog Card download ho gaya — story pe lagayein!");
          }
          resolve();
        }, "image/png");
      });
    } catch {
      toast("Download mein masla aaya — dubara try karein ya screenshot lein.");
    } finally {
      setBusy(false);
    }
  };

  const copyCaption = async () => {
    const current = card ?? preview;
    const text = `Funny Vlog · Mahar Abubakar Fan Card ${current.code}! ${HANDLE} ko TikTok par follow karein: ${SOCIALS.tiktok}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast("Caption copied — ab TikTok ya WhatsApp par paste karein!");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast(text);
    }
  };

  return (
    <section id="card" className="relative overflow-hidden border-t border-edge bg-coal/30 py-20 sm:py-24">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p
            data-reveal
            className="inline-flex items-center gap-2 rounded-full border border-gold/35 bg-gold/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-gold"
          >
            <CrownIcon className="h-3.5 w-3.5" /> Funny Vlog · Fan Card
          </p>
          <h2
            data-reveal
            className="mt-4 font-display text-4xl font-bold tracking-tight text-cream sm:text-5xl"
          >
            Create Your <span className="italic grad-text">Funny Vlog Card</span>
          </h2>
          <p data-reveal className="mt-3 text-base leading-relaxed text-fog">
            Left side par <strong className="font-semibold text-cream">Mahar Abubakar</strong> ki photo aur right side par apni photo select aur crop karke apna <strong className="font-semibold text-cream">Funny Vlog Card</strong> download karein.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-6xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left: Card Builder Form */}
          <div
            data-reveal
            className="min-w-0 space-y-5 rounded-3xl border border-edge bg-panel p-5 shadow-lg sm:p-7"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">
                  Naam *
                </span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={22}
                  placeholder="Aap ka naam"
                  className="w-full rounded-xl border border-edge bg-ink/70 px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-gold focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">
                  Shehar
                </span>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  maxLength={20}
                  placeholder="Lahore, Okara, Karachi…"
                  className="w-full rounded-xl border border-edge bg-ink/70 px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-gold focus:outline-none"
                />
              </label>
            </div>

            {/* User Photo Select + Crop Controls */}
            <div>
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-fog">
                Aap ki Photo (Right Side · Crop Option)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onClick={(e) => {
                  e.currentTarget.value = "";
                }}
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={openFilePicker}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-gold/55 bg-gold/10 px-4 py-2 text-xs font-bold text-gold transition-colors hover:bg-gold/20"
                >
                  <CameraIcon className="h-4 w-4" />
                  {userPhoto ? "Change Photo" : "Select Photo"}
                </button>
                {(rawPhoto || userPhoto) && (
                  <button
                    type="button"
                    onClick={() => setCropSrc(rawPhoto || userPhoto)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-edge bg-ink/50 px-3.5 py-2 text-xs font-semibold text-cream transition-colors hover:border-gold/50 hover:text-gold"
                  >
                    <ScissorsIcon className="h-3.5 w-3.5" /> Crop Photo
                  </button>
                )}
                {userPhoto && (
                  <button
                    type="button"
                    onClick={() => {
                      setUserPhoto(null);
                      setRawPhoto(null);
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-edge bg-ink/40 px-3.5 py-2 text-xs font-semibold text-fog transition-colors hover:border-tik/60 hover:text-tik"
                  >
                    <XIcon className="h-3.5 w-3.5" /> Remove
                  </button>
                )}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-fog">
                Favourite Vibe
              </span>
              <div className="flex flex-wrap gap-2">
                {VIBES.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVibe(v)}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                      vibe === v
                        ? "bg-gold text-[#09090d] shadow-sm"
                        : "border border-edge bg-ink/50 text-fog hover:border-gold/40 hover:text-cream"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-[11px] font-bold uppercase tracking-widest text-fog">
                Card Style
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {SKINS.map((s, idx) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => setSkinIndex(idx)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition-colors ${
                      skinIndex === idx
                        ? "border-gold bg-gold/10 text-cream"
                        : "border-edge bg-ink/40 text-fog hover:border-gold/40 hover:text-cream"
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/20"
                      style={{ background: s.accent }}
                    />
                    <span className="truncate">{s.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handleGenerateAndDownload}
                disabled={!valid || busy}
                className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-tik px-5 py-3 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {busy ? (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                ) : (
                  <CheckIcon className="h-4 w-4" />
                )}
                {busy ? "Creating Card..." : "Create & Download Card"}
              </button>
              <button
                type="button"
                onClick={copyCaption}
                disabled={!valid}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-edge bg-ink/50 px-4 py-3 text-xs font-bold text-fog transition-colors hover:border-gold/50 hover:text-gold disabled:cursor-not-allowed disabled:opacity-45"
              >
                {copied ? <CheckIcon className="h-4 w-4 text-mint" /> : <CopyIcon className="h-4 w-4" />}
                Copy Caption
              </button>
            </div>

            {!valid && (
              <p className="text-xs text-fog">
                Apna naam likhein (kam az kam 2 letters) — card turant ban jayega.
              </p>
            )}
          </div>

          {/* Right: Live Card Preview */}
          <div data-reveal className="min-w-0">
            <div
              className={`relative mx-auto w-full max-w-[560px] rounded-[1.85rem] p-[2px] shadow-2xl ${
                card ? "animate-pop" : ""
              }`}
              style={{
                background: `linear-gradient(135deg, ${skin.accent}, ${skin.secondary})`,
              }}
            >
              <div
                className="relative aspect-[8/5] overflow-hidden rounded-[calc(1.85rem-2px)] p-4 sm:p-7"
                style={{
                  background: `linear-gradient(135deg, ${skin.bg[0]} 0%, ${skin.bg[1]} 55%, ${skin.bg[2]} 100%)`,
                  color: skin.text,
                }}
              >
                <div
                  className="pointer-events-none absolute -left-12 -top-12 h-44 w-44 rounded-full blur-[65px] opacity-25"
                  style={{ background: skin.accent }}
                />
                <div
                  className="pointer-events-none absolute -bottom-16 -right-8 h-52 w-52 rounded-full blur-[75px] opacity-20"
                  style={{ background: skin.secondary }}
                />

                <div className="relative flex h-full flex-col justify-between">
                  {/* Top Row: Left = Mahar Abubakar Photo + FUNNY VLOG | Right = User Selectable Photo */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                      <div
                        className="relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border-2 sm:h-16 sm:w-16"
                        style={{ borderColor: skin.accent }}
                      >
                        <picture>
                          <source srcSet="/images/abubakar-hero.webp" type="image/webp" />
                          <img
                            src="/images/abubakar-hero.jpg"
                            alt="Mahar Abubakar"
                            loading="eager"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </picture>
                      </div>
                      <div className="min-w-0">
                        <p
                          className="truncate font-display text-base font-bold tracking-wide sm:text-xl"
                          style={{ color: skin.text }}
                        >
                          FUNNY VLOG
                        </p>
                        <p
                          className="mt-0.5 truncate text-[9px] font-bold uppercase tracking-[0.18em] sm:text-[10px]"
                          style={{ color: skin.accent }}
                        >
                          Mahar Abubakar · {HANDLE}
                        </p>
                        <span
                          className="mt-1.5 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[8.5px] font-bold uppercase tracking-widest sm:px-2.5 sm:text-[9.5px]"
                          style={{
                            borderColor: skin.border,
                            backgroundColor: hexAlpha(skin.accent, 0.14),
                            color: skin.accent,
                          }}
                        >
                          <CrownIcon className="h-2.5 w-2.5" /> Fan Card
                        </span>
                      </div>
                    </div>

                    {/* Right Side: User Photo Slot (click to select or crop) */}
                    <button
                      type="button"
                      onClick={userPhoto ? () => setCropSrc(rawPhoto || userPhoto) : openFilePicker}
                      aria-label={userPhoto ? "Adjust or crop your photo" : "Select your photo for card"}
                      className="group relative flex h-20 w-20 shrink-0 flex-col items-center justify-center overflow-hidden rounded-2xl border-2 transition-transform hover:scale-105 sm:h-28 sm:w-28"
                      style={{
                        borderColor: skin.accent,
                        borderStyle: userPhoto ? "solid" : "dashed",
                        backgroundColor: hexAlpha(skin.accent, 0.1),
                      }}
                    >
                      {userPhoto ? (
                        <>
                          <img
                            src={userPhoto}
                            alt={preview.name}
                            className="h-full w-full object-cover"
                          />
                          <span className="absolute inset-0 grid place-items-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                            <ScissorsIcon className="h-4 w-4 text-white" />
                          </span>
                        </>
                      ) : (
                        <span style={{ color: skin.accent }} className="flex flex-col items-center">
                          <CameraIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                          <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider sm:text-[9px]">
                            Select
                          </span>
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Middle: User Name, City & Vibe */}
                  <div className="my-auto py-1">
                    <p
                      className="truncate font-display text-2xl font-bold leading-tight tracking-tight sm:text-3xl"
                      style={{ color: skin.text }}
                    >
                      {preview.name.toUpperCase()}
                    </p>
                    <div
                      className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold sm:text-xs"
                      style={{ color: skin.muted }}
                    >
                      <span className="inline-flex items-center gap-1">
                        <MapPinIcon className="h-3 w-3" /> {preview.city}
                      </span>
                      <span
                        className="inline-flex items-center gap-1"
                        style={{ color: skin.accent }}
                      >
                        <FlameIcon className="h-3 w-3" /> {preview.vibe}
                      </span>
                    </div>
                  </div>

                  {/* Bottom: Handle, Code, Barcode */}
                  <div
                    className="flex items-end justify-between gap-3 border-t pt-2.5"
                    style={{ borderColor: skin.border }}
                  >
                    <div className="min-w-0">
                      <p
                        className="flex items-center gap-1.5 truncate font-mono text-[11px] font-bold"
                        style={{ color: skin.accent }}
                      >
                        <TikTokIcon className="h-3 w-3 shrink-0" /> {HANDLE}
                      </p>
                      <p
                        className="mt-0.5 truncate font-mono text-[9.5px]"
                        style={{ color: skin.muted }}
                      >
                        {preview.code} · since {preview.since}
                      </p>
                    </div>
                    <div className="flex h-6 shrink-0 items-end gap-[2px] opacity-85" aria-hidden="true">
                      {barcodeWidths(preview.name).map((w, i) => (
                        <span
                          key={i}
                          style={{
                            width: Math.max(1.5, w / 2.4),
                            height: "100%",
                            background: i % 2 === 0 ? skin.barcodeColor : "transparent",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <ImageCropModal
        src={cropSrc}
        onCancel={() => setCropSrc(null)}
        onApply={(cropped) => {
          setUserPhoto(cropped);
          setCropSrc(null);
          toast("Photo crop ho kar card par lag gayi!");
        }}
      />
    </section>
  );
}
