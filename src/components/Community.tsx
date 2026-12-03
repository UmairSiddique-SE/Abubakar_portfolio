import { useState } from "react";
import { SOCIALS, WHATSAPP_URL, buildWhatsAppMessage } from "../data";
import { MapPinIcon, PlayIcon, TikTokIcon, WhatsAppIcon } from "./Icons";
import VisitorCounter from "./VisitorCounter";

export function Collab() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  const whatsappMessage = buildWhatsAppMessage({ name, city, purpose: "", message });

  const sendWhatsApp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const url = `${WHATSAPP_URL}?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <section id="collab" className="border-t border-edge bg-coal/40 py-14 sm:py-16">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="rounded-2xl border border-edge bg-panel p-6 shadow-lg sm:p-8">
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#25D366]/10 text-[#25D366]">
              <WhatsAppIcon className="h-6 w-6" />
            </span>
            <h2 className="font-display text-2xl font-bold text-cream">
              WhatsApp Contact
            </h2>
          </div>

          <form onSubmit={sendWhatsApp} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-left text-sm font-medium text-fog" htmlFor="whatsapp-name">
                Name
                <input
                  id="whatsapp-name"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  autoComplete="name"
                  placeholder="Your name"
                  className="mt-2 min-h-11 w-full rounded-lg border border-edge bg-ink px-3.5 py-2.5 text-sm text-cream placeholder:text-fog/55 outline-none transition-colors focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/15"
                />
              </label>
              <label className="block text-left text-sm font-medium text-fog" htmlFor="whatsapp-city">
                City
                <input
                  id="whatsapp-city"
                  required
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  autoComplete="address-level2"
                  placeholder="Your city"
                  className="mt-2 min-h-11 w-full rounded-lg border border-edge bg-ink px-3.5 py-2.5 text-sm text-cream placeholder:text-fog/55 outline-none transition-colors focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/15"
                />
              </label>
            </div>

            <label className="block text-left text-sm font-medium text-fog" htmlFor="whatsapp-message">
              Message
              <textarea
                id="whatsapp-message"
                required
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={3}
                placeholder="Write your message..."
                className="mt-2 w-full resize-y rounded-lg border border-edge bg-ink px-3.5 py-3 text-sm text-cream placeholder:text-fog/55 outline-none transition-colors focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/15"
              />
            </label>

            <button
              type="submit"
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-5 py-3 text-sm font-bold text-[#062b16] transition-colors hover:bg-[#20c45e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Send by WhatsApp
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="relative border-t border-edge bg-ink">
      <div className="mx-auto max-w-7xl px-4 pb-10 pt-14 sm:px-6 sm:pt-16 lg:px-8">
        <p className="stroke-faint select-none whitespace-nowrap text-center font-display text-[clamp(1.85rem,7.2vw,5.8rem)] font-bold leading-none tracking-tight">
          MAHAR ABUBAKAR
        </p>

        <div className="mt-10 grid gap-10 sm:mt-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/50 bg-panel font-display text-lg font-bold text-gold">
                M
              </span>
              <span className="font-display text-xl font-bold tracking-wide text-cream">
                Mahar Abubakar
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-fog">
              Punjab ki galiyon se, dilon tak. Comedy, trends aur desi kahaniyan — Mahar Abubakar aur Mahar Squad ke saath.
            </p>
            <p
              lang="ur"
              dir="rtl"
              className="mt-3 block w-fit font-urdu text-lg leading-[2.2] text-gold"
            >
              شکریہ — محبت جاری رکھیں
            </p>
            <div className="mt-5 flex items-center gap-2.5">
              {[
                { href: SOCIALS.tiktok, icon: TikTokIcon, label: "TikTok" },
                { href: "#live", icon: PlayIcon, label: "Videos" },
                { href: WHATSAPP_URL, icon: WhatsAppIcon, label: "WhatsApp" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  {...(s.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                  aria-label={s.label}
                  title={s.label}
                  className="grid h-10 w-10 place-items-center rounded-xl border border-edge bg-panel/60 text-fog transition-colors hover:border-gold/60 hover:text-gold"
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
                ["#card", "Create Member Card"],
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
            <ul className="mt-4 space-y-3 text-sm text-fog">
              <li>
                <a href="#collab" className="transition-colors hover:text-gold">
                  Brand collaborations
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPinIcon className="h-4 w-4 text-gold" /> Punjab, Pakistan
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex justify-center">
          <VisitorCounter />
        </div>
        <div className="mt-8 border-t border-edge pt-7">
          <div className="relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-r from-gold/15 via-panel to-gold/10 px-5 py-5 shadow-[0_12px_40px_rgba(212,175,55,0.10)] sm:px-7 sm:py-6">
            <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-gold/10 blur-2xl" />
            <div className="relative flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-gold/40 bg-gold/15 text-xl text-gold">
                  ✦
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-gold">
                    Need a website?
                  </p>
                  <p className="mt-1 text-sm font-medium text-cream sm:text-base">
                    Let’s build a great one for you.
                  </p>
                </div>
              </div>
              <div className="flex flex-col items-center gap-1 sm:items-end">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-fog">
                  Designed &amp; developed by
                </span>
                <a
                  href="https://umair-siddique.vercel.app/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-gold px-5 py-2.5 font-display text-base font-extrabold tracking-wide text-ink shadow-lg shadow-gold/15 transition-all hover:-translate-y-0.5 hover:bg-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:text-lg"
                >
                  Umair Siddique
                  <span aria-hidden="true">↗</span>
                </a>
                <span className="text-[10px] text-fog">
                  Click my name to explore my work
                </span>
              </div>
            </div>
          </div>
          <div className="mt-5 flex justify-center sm:justify-start">
            <p className="text-center text-xs text-fog/75 sm:text-left">
              © 2026 Mahar Abubakar · All rights reserved
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
