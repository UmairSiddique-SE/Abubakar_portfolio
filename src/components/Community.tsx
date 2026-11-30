import { useState } from "react";
import { SOCIALS, WHATSAPP_DISPLAY, WHATSAPP_URL } from "../data";
import { toast } from "../hooks";
import {
  CheckIcon,
  CopyIcon,
  MailIcon,
  MapPinIcon,
  PlayIcon,
  SendIcon,
  TikTokIcon,
} from "./Icons";

/* ————————————————— COLLAB ————————————————— */

const COLLAB_TYPES = ["Brand Deal", "Shoutout", "Event / Meetup", "Squad Application", "Kuch aur"];

export function Collab() {
  const [form, setForm] = useState({ name: "", email: "", brand: "", type: COLLAB_TYPES[0], message: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError("Apna naam likhein.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return setError("Sahi email address likhein — reply wahin aayega.");
    if (form.message.trim().length < 10) return setError("Proposal thora detail mein likhein (kam az kam 10 letters).");
    setError("");
    setSending(true);
    const text = encodeURIComponent(
      `*Mahar Abubakar — ${form.type}*\nName: ${form.name}\nContact: ${form.email}\nBrand: ${form.brand || "N/A"}\n\nProposal:\n${form.message}`
    );
    window.open(`${WHATSAPP_URL}?text=${text}`, "_blank", "noopener,noreferrer");
    window.setTimeout(() => {
      setSending(false);
      setDone(true);
      toast("WhatsApp par proposal ready hai 📲");
    }, 400);
  };

  const copyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(WHATSAPP_DISPLAY);
      toast("WhatsApp number copied 📋");
    } catch {
      toast(WHATSAPP_DISPLAY);
    }
  };

  return (
    <section id="collab" className="relative border-t border-edge bg-coal/50 py-24 lg:py-32">
      <div className="pointer-events-none absolute -left-32 top-0 h-[400px] w-[400px] rounded-full bg-grape/10 blur-[130px]" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2.5rem] border border-edge bg-gradient-to-br from-panel via-coal to-panel">
          <div className="grid lg:grid-cols-2">
            {/* left — pitch */}
            <div className="relative p-8 sm:p-12">
              <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-tik/15 blur-[80px]" />
              <p data-reveal className="text-[11px] font-bold uppercase tracking-[0.3em] text-mint">Collabs & Booking</p>
              <h2 data-reveal className="mt-3 font-display text-4xl font-black leading-tight tracking-tight text-cream sm:text-5xl">
                Brand ho?
                <br />
                <span className="grad-text">Viral karte hain.</span>
              </h2>
              <p data-reveal className="mt-5 max-w-md text-lg leading-relaxed text-fog">
                Naya channel, bari energy — clean desi content aur squad-level production, day-one rates pe.
                Early partner bano: <span className="font-semibold text-cream">jab feed barhegi, aapka brand saath barhega.</span>
              </p>

              <div data-reveal className="mt-8 space-y-4">
                <button
                  onClick={copyWhatsApp}
                  className="group flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-edge bg-ink/60 px-5 py-4 text-left transition-colors hover:border-ice/50"
                >
                  <span>
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-fog">Business WhatsApp</span>
                    <span className="font-mono text-sm text-cream">{WHATSAPP_DISPLAY}</span>
                  </span>
                  <CopyIcon className="h-4 w-4 text-fog transition-colors group-hover:text-ice" />
                </button>
                <div className="flex flex-wrap items-center gap-3">
                  {[
                    { href: SOCIALS.tiktok, icon: TikTokIcon, label: "TikTok", hover: "hover:text-ice hover:border-ice/50" },
                    { href: "#live", icon: PlayIcon, label: "Live feed", hover: "hover:text-tik hover:border-tik/50" },
                    { href: WHATSAPP_URL, icon: MailIcon, label: "WhatsApp", hover: "hover:text-mint hover:border-mint/50" },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                      aria-label={s.label}
                      className={`grid h-12 w-12 place-items-center rounded-xl border border-edge bg-ink/60 text-fog transition-all hover:-translate-y-1 ${s.hover}`}
                    >
                      <s.icon />
                    </a>
                  ))}
                  <span className="rounded-full border border-mint/40 bg-mint/10 px-4 py-2 text-[11px] font-bold text-mint">
                    ⚡ Reply within 48h
                  </span>
                </div>
              </div>

            </div>

            {/* right — form */}
            <div className="relative border-t border-edge bg-ink/40 p-8 sm:p-12 lg:border-l lg:border-t-0">
              {done ? (
                <div className="flex h-full flex-col items-center justify-center py-16 text-center">
                  <span className="grid h-20 w-20 animate-pop place-items-center rounded-full bg-mint/15 text-mint">
                    <CheckIcon className="h-9 w-9" />
                  </span>
                  <h3 className="mt-6 font-display text-2xl font-extrabold text-cream">Ho gaya! 🎉</h3>
                  <p className="mt-3 max-w-xs text-fog">
                    WhatsApp par proposal message open ho gaya hai. Send kar dein — jaldi reply milega.
                  </p>
                  <button
                    onClick={() => {
                      setDone(false);
                      setForm({ name: "", email: "", brand: "", type: COLLAB_TYPES[0], message: "" });
                    }}
                    className="mt-8 rounded-xl border border-edge px-6 py-3 text-sm font-bold text-cream transition-colors hover:border-ice/60 hover:text-ice"
                  >
                    Send another
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} className="space-y-4" data-reveal>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">Naam *</span>
                      <input value={form.name} onChange={set("name")} placeholder="Full name" className="w-full rounded-xl border border-edge bg-panel/80 px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-ice" />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">Email *</span>
                      <input value={form.email} onChange={set("email")} type="email" placeholder="you@brand.com" className="w-full rounded-xl border border-edge bg-panel/80 px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-ice" />
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">Brand / Company</span>
                      <input value={form.brand} onChange={set("brand")} placeholder="Optional" className="w-full rounded-xl border border-edge bg-panel/80 px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-ice" />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">Kya kaam hai?</span>
                      <select value={form.type} onChange={set("type")} className="w-full appearance-none rounded-xl border border-edge bg-panel/80 px-4 py-3 text-sm text-cream focus:border-ice">
                        {COLLAB_TYPES.map((t) => (
                          <option key={t} value={t} className="bg-panel">{t}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">Proposal *</span>
                    <textarea value={form.message} onChange={set("message")} rows={5} placeholder="Campaign, budget range, timeline — jitni detail utna behtar…" className="w-full resize-none rounded-xl border border-edge bg-panel/80 px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-ice" />
                  </label>
                  {error && <p className="rounded-lg bg-tik/10 px-3 py-2 text-[13px] font-semibold text-tik">{error}</p>}
                  <button
                    type="submit"
                    disabled={sending}
                    className="flex w-full items-center justify-center gap-2.5 rounded-xl grad-brand py-4 font-display text-sm font-bold text-ink transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_40px_rgba(143,91,255,0.5)] disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" /> Bhej rahe hain…
                      </>
                    ) : (
                      <>
                        <SendIcon className="h-4 w-4" /> Send Proposal
                      </>
                    )}
                  </button>
                  <p className="text-center text-[11px] text-fog/70">
                    Ya seedha WhatsApp karo — <a className="text-ice hover:underline" href={WHATSAPP_URL} target="_blank" rel="noreferrer">{WHATSAPP_DISPLAY}</a>
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}

/* ————————————————— FOOTER ————————————————— */

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-edge bg-ink">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px grad-brand opacity-60" />
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <p className="stroke-faint select-none text-center font-display text-[clamp(2.4rem,9vw,7rem)] font-black leading-none tracking-tight">
          MAHAR ABUBAKAR
        </p>

        <div className="mt-12 grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl grad-brand">
                <span className="grid h-[37px] w-[37px] place-items-center rounded-[10px] bg-ink font-display text-sm font-extrabold text-cream">M</span>
              </span>
              <span className="font-display text-sm font-bold tracking-widest text-cream">MAHAR ABUBAKAR</span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog">
              Punjab ki galiyon se, dilon tak. Comedy, trends aur desi kahaniyan — TikTok Star ke saath, roz.
            </p>
            <p className="mt-4 font-urdu text-lg leading-loose text-ice/80" dir="rtl">شکریہ — محبت جاری رکھیں</p>
            <div className="mt-5 flex gap-2.5">
              {[
                { href: SOCIALS.tiktok, icon: TikTokIcon, label: "TikTok" },
                { href: "#live", icon: PlayIcon, label: "Live feed" },
                { href: WHATSAPP_URL, icon: MailIcon, label: "WhatsApp" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-lg border border-edge text-fog transition-all hover:-translate-y-1 hover:border-ice/50 hover:text-ice"
                >
                  <s.icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-fog">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                ["#live", "Live TikTok Feed"],
                ["#about", "The Story"],
                ["#squad", "Meet the Mahar Squad"],
                ["/creators/", "Creator Profile Directory"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-fog transition-colors hover:text-ice">{label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-fog">Contact</p>
            <ul className="mt-4 space-y-2.5 text-sm text-fog">
              <li><a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="font-mono transition-colors hover:text-ice">{WHATSAPP_DISPLAY}</a></li>
              <li><a href="#collab" className="transition-colors hover:text-ice">Brand collabs</a></li>
              <li className="flex items-center gap-1.5"><MapPinIcon className="h-3.5 w-3.5 text-tik" /> Punjab, Pakistan</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-edge pt-6 text-sm text-fog sm:flex-row">
          <p className="text-center sm:text-left text-fog/80">© 2026 Mahar Abubakar · All rights reserved</p>
          <div className="flex items-center gap-2 rounded-full border border-volt/40 bg-volt/10 px-4 py-2 font-display text-xs font-bold text-cream shadow-[0_0_20px_rgba(255,182,46,0.15)] backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-volt animate-pulse" />
            Developed by <span className="text-volt font-black tracking-wide">Umair Siddique</span>
          </div>
        </div>
      </div>
    </footer>
  );
}