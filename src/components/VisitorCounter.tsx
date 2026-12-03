import { useEffect, useRef } from "react";

export default function VisitorCounter() {
  const counterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const counter = counterRef.current;
    if (!counter) return;

    // CounterAPI's documented embed reads configuration from the .counterapi element.
    counter.setAttribute("ns", "mahar-abubakar.vercel.app");
    counter.setAttribute("action", "view");
    counter.setAttribute("key", "website-visitors");
    counter.setAttribute("noCss", "true");
    counter.setAttribute("noIcon", "true");

    // Load the embed once, after the counter element is present in the DOM.
    if (!document.getElementById("counterapi-embed-script")) {
      const script = document.createElement("script");
      script.id = "counterapi-embed-script";
      script.src = "https://counterapi.com/c.js";
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  return (
    <div
      className="mx-auto inline-flex min-h-12 items-center gap-3 rounded-full border border-gold/30 bg-panel/80 px-4 py-2.5 shadow-[0_6px_24px_rgba(212,175,55,0.08)]"
      aria-label="Website visitor counter"
    >
      <span className="grid h-8 w-8 place-items-center rounded-full bg-gold/15 text-gold" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-fog">
          Website visitors
        </span>
        <div
          ref={counterRef}
          className="counterapi min-h-5 font-display text-base font-extrabold tabular-nums text-gold"
          aria-live="polite"
        />
      </span>
    </div>
  );
}
