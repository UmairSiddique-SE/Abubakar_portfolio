import { useState } from "react";
import { SOCIALS, WHATSAPP_DISPLAY, WHATSAPP_URL, buildWhatsAppMessage } from "../data";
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
    <section id="collab" className="border-t border-edge bg-coal/40 py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-edge bg-panel shadow-xl">
          <div className="grid lg:grid-cols-2">
            <div className="p-8 sm:p-12">
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-gold">
                Community &amp; Collaboration
              </p>
              <h2 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight text-cream sm:text-5xl">
                Partner with the <span className="italic grad-text">Mahar Squad</span>
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-fog">
                For brand campaigns, shoutouts, event appearances, or creative collaborations in Punjab and beyond, reach out directly to our management team on WhatsApp.
              </p>
              <span className="mt-8 inline-flex rounded-full border border-mint/35 bg-mint/10 px-4 py-2 text-[11px] font-bold text-mint">
                Reply within 48h
              </span>
            </div>

            <div className="flex flex-col items-center justify-center border-t border-edge bg-ink/25 p-8 sm:p-10 lg:border-l lg:border-t-0">
              <div className="mb-5 grid h-16 w-16 place-items-center rounded-2xl bg-[#25D366]/12 text-[#25D366]">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="h-9 w-9" fill="currentColor">
                  <path d="M20.52 3.48A11.87 11.87 0 0 0 12.08 0C5.5 0 .15 5.35.15 11.93c0 2.1.55 4.15 1.6 5.96L0 24l6.27-1.64a11.9 11.9 0 0 0 5.8 1.48h.01c6.58 0 11.93-5.35 11.93-11.93 0-3.19-1.24-6.19-3.49-8.43ZM12.08 21.8h-.01a9.9 9.9 0 0 1-5.04-1.38l-.36-.21-3.72.97.99-3.63-.24-.37a9.87 9.87 0 0 1-1.52-5.25c0-5.46 4.44-9.9 9.91-9.9a9.83 9.83 0 0 1 7.01 2.91 9.83 9.83 0 0 1 2.9 7.02c0 5.46-4.44 9.9-9.92 9.9Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.21 5.09 4.5.71.31 1.26.5 1.69.64.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.13-.27-.2-.57-.35Z" />
                </svg>
              </div>
              <h3 className="font-display text-2xl font-bold text-cream">
                Contact the Mahar Squad
              </h3>
              <p className="mt-2 max-w-sm text-center text-sm leading-relaxed text-fog">
                Add your details and send a direct message to the Mahar Squad on WhatsApp.
              </p>

              <form onSubmit={sendWhatsApp} className="mt-7 w-full max-w-md space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-left text-xs font-semibold text-fog" htmlFor="whatsapp-name">
                    Your name *
                    <input
                      id="whatsapp-name"
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      autoComplete="name"
                      placeholder="Enter your name"
                      className="mt-2 min-h-12 w-full rounded-xl border border-edge bg-panel px-4 py-3 text-sm text-cream placeholder:text-fog/55 outline-none transition-colors focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20"
                    />
                  </label>
                  <label className="block text-left text-xs font-semibold text-fog" htmlFor="whatsapp-city">
                    City *
                    <input
                      id="whatsapp-city"
                      required
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      autoComplete="address-level2"
                      placeholder="Enter your city"
                      className="mt-2 min-h-12 w-full rounded-xl border border-edge bg-panel px-4 py-3 text-sm text-cream placeholder:text-fog/55 outline-none transition-colors focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20"
                    />
                  </label>
                </div>

                <label className="block text-left text-xs font-semibold text-fog" htmlFor="whatsapp-message">
                  Your message *
                  <textarea
                    id="whatsapp-message"
                    required
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    rows={3}
                    placeholder="Apna paigham likhein..."
                    className="mt-2 w-full resize-y rounded-xl border border-edge bg-panel px-4 py-3 text-left text-sm text-cream placeholder:text-fog/60 outline-none transition-colors focus:border-[#25D366] focus:ring-2 focus:ring-[#25D366]/20"
                  />
                </label>


                <button
                  type="submit"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3.5 text-sm font-bold text-[#062b16] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#20c45e] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366]"
                >
                  <span>Send by WhatsApp</span>
                </button>
                <p className="text-center text-[11px] text-fog/60">Your phone number is not displayed on this page.</p>
              </form>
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
              <li>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-gold"
                >
                  <WhatsAppIcon className="h-4 w-4 text-mint" /> {WHATSAPP_DISPLAY}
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
