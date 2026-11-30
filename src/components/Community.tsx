import { useState } from "react";
import { SOCIALS, WHATSAPP_CHAT_URL, WHATSAPP_DISPLAY, WHATSAPP_URL } from "../data";
import { toast } from "../hooks";
import { validateCollabForm } from "../utils/validation";
import {
  CheckIcon,
  CopyIcon,
  MailIcon,
  MapPinIcon,
  PlayIcon,
  SendIcon,
  TikTokIcon,
} from "./Icons";

const COLLAB_TYPES = [
  "Brand Deal",
  "Shoutout",
  "Event / Meetup",
  "Squad Application",
  "Other Inquiry",
];

export function Collab() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    brand: "",
    type: COLLAB_TYPES[0],
    message: "",
    website: "", // honeypot anti-spam
  });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [lastSubmitAt, setLastSubmitAt] = useState(0);

  const set =
    (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastSubmitAt < 5000) {
      setError("Please wait a few seconds before submitting again.");
      return;
    }

    const validationError = validateCollabForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSending(true);
    setLastSubmitAt(now);

    const text = encodeURIComponent(
      `*Mahar Abubakar — ${form.type}*\nName: ${form.name.trim()}\nEmail: ${form.email.trim()}\nBrand: ${form.brand.trim() || "N/A"}\n\nProposal:\n${form.message.trim()}`
    );

    const popup = window.open(`${WHATSAPP_URL}?text=${text}`, "_blank", "noopener,noreferrer");
    window.setTimeout(() => {
      setSending(false);
      if (!popup) {
        setError("Pop-up blocked by browser. Please use the direct WhatsApp link below.");
        return;
      }
      setDone(true);
      toast("WhatsApp proposal draft opened");
    }, 350);
  };

  const copyWhatsApp = async () => {
    try {
      await navigator.clipboard.writeText(WHATSAPP_DISPLAY);
      toast("WhatsApp number copied");
    } catch {
      toast(WHATSAPP_DISPLAY);
    }
  };

  return (
    <section id="collab" className="border-t border-edge bg-coal/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-edge bg-panel shadow-xl">
          <div className="grid lg:grid-cols-2">
            {/* Left — Editorial Pitch */}
            <div className="p-8 sm:p-12">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold">
                Community &amp; Collaboration
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight text-cream sm:text-5xl">
                Partner with the <span className="italic grad-text">Mahar Squad</span>
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-fog">
                For brand campaigns, shoutouts, event appearances, or creative collaborations in Punjab and beyond, reach out directly to our management team.
              </p>

              <div className="mt-8 space-y-4">
                <button
                  type="button"
                  onClick={copyWhatsApp}
                  className="group flex w-full max-w-md items-center justify-between gap-3 rounded-2xl border border-edge bg-ink/40 px-5 py-4 text-left transition-colors hover:border-gold/50"
                >
                  <span>
                    <span className="block text-[10px] font-bold uppercase tracking-widest text-fog">
                      Official Business WhatsApp
                    </span>
                    <span className="font-mono text-sm font-semibold text-cream">{WHATSAPP_DISPLAY}</span>
                  </span>
                  <CopyIcon className="h-4 w-4 text-fog transition-colors group-hover:text-gold" />
                </button>

                <div className="flex flex-wrap items-center gap-3">
                  {[
                    { href: SOCIALS.tiktok, icon: TikTokIcon, label: "Official TikTok" },
                    { href: "#live", icon: PlayIcon, label: "Squad Video Feed" },
                    { href: WHATSAPP_URL, icon: MailIcon, label: "WhatsApp Chat" },
                  ].map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                      aria-label={s.label}
                      className="grid h-11 w-11 place-items-center rounded-xl border border-edge bg-ink/40 text-fog transition-colors hover:border-gold/50 hover:text-gold"
                    >
                      <s.icon />
                    </a>
                  ))}
                  <span className="rounded-full border border-mint/35 bg-mint/10 px-4 py-2 text-[11px] font-bold text-mint">
                    Reply within 48h
                  </span>
                </div>
              </div>
            </div>

            {/* Right — Validated Form */}
            <div className="border-t border-edge bg-ink/25 p-8 sm:p-12 lg:border-l lg:border-t-0">
              {done ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <span className="grid h-16 w-16 animate-pop place-items-center rounded-full bg-mint/15 text-mint">
                    <CheckIcon className="h-8 w-8" />
                  </span>
                  <h3 className="mt-5 font-display text-2xl font-bold text-cream">
                    WhatsApp Draft Ready
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-fog">
                    Your proposal has been prepared in WhatsApp. Tap Send in WhatsApp to deliver it to our team.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setDone(false);
                      setForm({
                        name: "",
                        email: "",
                        brand: "",
                        type: COLLAB_TYPES[0],
                        message: "",
                        website: "",
                      });
                    }}
                    className="mt-6 rounded-xl border border-edge px-6 py-2.5 text-xs font-bold text-cream hover:border-gold hover:text-gold"
                  >
                    Prepare another proposal
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="space-y-4">
                  {/* Honeypot field */}
                  <div className="hidden" aria-hidden="true">
                    <label>
                      Website
                      <input
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.website}
                        onChange={set("website")}
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">
                        Full Name *
                      </span>
                      <input
                        value={form.name}
                        onChange={set("name")}
                        required
                        placeholder="Your name"
                        className="w-full rounded-xl border border-edge bg-panel px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-gold"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">
                        Email *
                      </span>
                      <input
                        value={form.email}
                        onChange={set("email")}
                        type="email"
                        required
                        placeholder="you@brand.com"
                        className="w-full rounded-xl border border-edge bg-panel px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-gold"
                      />
                    </label>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">
                        Brand / Company
                      </span>
                      <input
                        value={form.brand}
                        onChange={set("brand")}
                        placeholder="Optional"
                        className="w-full rounded-xl border border-edge bg-panel px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-gold"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">
                        Inquiry Type
                      </span>
                      <select
                        value={form.type}
                        onChange={set("type")}
                        className="w-full appearance-none rounded-xl border border-edge bg-panel px-4 py-3 text-sm text-cream focus:border-gold"
                      >
                        {COLLAB_TYPES.map((t) => (
                          <option key={t} value={t} className="bg-panel">
                            {t}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-widest text-fog">
                      Proposal Details *
                    </span>
                    <textarea
                      value={form.message}
                      onChange={set("message")}
                      required
                      rows={4}
                      placeholder="Campaign brief, timeline, and collaboration goals..."
                      className="w-full resize-none rounded-xl border border-edge bg-panel px-4 py-3 text-sm text-cream placeholder:text-fog/50 focus:border-gold"
                    />
                  </label>

                  {error && (
                    <p role="alert" className="rounded-lg border border-tik/30 bg-tik/10 px-3 py-2 text-xs font-semibold text-tik">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={sending}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-3.5 text-sm font-bold text-[#09090d] shadow-sm transition-all hover:-translate-y-0.5 disabled:opacity-60"
                  >
                    {sending ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#09090d]/30 border-t-[#09090d]" />
                        Preparing WhatsApp...
                      </>
                    ) : (
                      <>
                        <SendIcon className="h-4 w-4" /> Send via WhatsApp
                      </>
                    )}
                  </button>

                  <p className="text-center text-[11px] text-fog">
                    Prefer direct chat?{" "}
                    <a
                      className="font-mono text-gold hover:underline"
                      href={WHATSAPP_CHAT_URL}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {WHATSAPP_DISPLAY}
                    </a>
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

export function Footer() {
  return (
    <footer className="relative border-t border-edge bg-ink">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 lg:px-8">
        <p className="stroke-faint select-none text-center font-display text-[clamp(2.4rem,8vw,6.2rem)] font-bold leading-none tracking-tight">
          MAHAR ABUBAKAR
        </p>

        <div className="mt-12 grid gap-10 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl border border-gold/50 bg-panel font-display text-lg font-bold text-gold">
                M
              </span>
              <span className="font-display text-lg font-bold tracking-wide text-cream">
                Mahar Abubakar
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog">
              Punjab ki galiyon se, dilon tak. Comedy, trends aur desi kahaniyan — Mahar Abubakar aur Mahar Squad ke saath.
            </p>
            <p className="mt-3 font-urdu text-lg leading-loose text-gold/85" dir="rtl">
              شکریہ — محبت جاری رکھیں
            </p>
            <div className="mt-5 flex gap-2.5">
              {[
                { href: SOCIALS.tiktok, icon: TikTokIcon, label: "TikTok" },
                { href: "#live", icon: PlayIcon, label: "Videos" },
                { href: WHATSAPP_URL, icon: MailIcon, label: "WhatsApp" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  aria-label={s.label}
                  className="grid h-10 w-10 place-items-center rounded-lg border border-edge text-fog transition-colors hover:border-gold/50 hover:text-gold"
                >
                  <s.icon className="h-4.5 w-4.5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-fog">Explore</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[
                ["#live", "Squad TikTok Feed"],
                ["#about", "About Mahar Abubakar"],
                ["#squad", "Meet the Mahar Squad"],
                ["/creators/", "Creator Profiles Directory"],
                ["#faq", "FAQ"],
              ].map(([href, label]) => (
                <li key={href}>
                  <a href={href} className="text-fog transition-colors hover:text-gold">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-fog">Contact</p>
            <ul className="mt-4 space-y-2.5 text-sm text-fog">
              <li>
                <a href={WHATSAPP_CHAT_URL} target="_blank" rel="noreferrer" className="font-mono transition-colors hover:text-gold">
                  {WHATSAPP_DISPLAY}
                </a>
              </li>
              <li>
                <a href="#collab" className="transition-colors hover:text-gold">
                  Brand collaborations
                </a>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPinIcon className="h-3.5 w-3.5 text-gold" /> Punjab, Pakistan
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-edge pt-6 text-sm text-fog sm:flex-row">
          <p className="text-center text-fog/85 sm:text-left">
            © 2026 Mahar Abubakar · All rights reserved
          </p>
          <p className="rounded-full border border-gold/35 bg-panel px-4 py-1.5 text-xs font-semibold text-cream">
            Developed by <span className="font-bold text-gold">Umair Siddique</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
