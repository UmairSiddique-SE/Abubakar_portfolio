import { useEffect, useRef, useState } from "react";

type CounterResponse = { value?: number; count?: number };

const COUNTER_URL =
  "https://counterapi.com/api/mahar-abubakar.vercel.app/view/website-visitors";

export default function VisitorCounter() {
  const [visits, setVisits] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const countedThisMount = useRef(false);

  useEffect(() => {
    if (countedThisMount.current) return;
    countedThisMount.current = true;

    // JSONP avoids browser CORS restrictions on the public CounterAPI endpoint.
    const callbackName = `__maharVisitorCount_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const script = document.createElement("script");
    const globalWindow = window as unknown as Record<string, unknown>;
    let settled = false;

    const cleanup = () => {
      delete globalWindow[callbackName];
      script.remove();
    };

    globalWindow[callbackName] = (data: CounterResponse) => {
      settled = true;
      const count = Number(data?.value ?? data?.count);
      if (Number.isFinite(count)) {
        setVisits(count);
        setFailed(false);
      } else {
        setFailed(true);
      }
      cleanup();
    };

    script.src = `${COUNTER_URL}?callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      if (settled) return;
      settled = true;
      setFailed(true);
      cleanup();
    };

    document.head.appendChild(script);
  }, []);

  return (
    <div
      className="mx-auto inline-flex items-center gap-3 rounded-full border border-gold/30 bg-panel/80 px-4 py-2.5 shadow-[0_6px_24px_rgba(212,175,55,0.08)]"
      aria-live="polite"
      aria-label={visits === null ? "Website visitor count loading" : `${visits.toLocaleString()} website visitors`}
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
        <span className="font-display text-base font-extrabold tabular-nums text-gold">
          {visits === null ? (failed ? "Unavailable" : "…") : visits.toLocaleString("en-US")}
        </span>
      </span>
    </div>
  );
}
