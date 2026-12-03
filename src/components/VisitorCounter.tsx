import { useEffect, useState } from "react";

const COUNTER_URL =
  "https://counterapi.com/api/mahar-abubakar.vercel.app/view/website-visitors";
const VISIT_MARKER = "mahar-site-visitor-counted-at";
const ONE_DAY = 24 * 60 * 60 * 1000;

type CounterResponse = { value?: number; count?: number };

export default function VisitorCounter() {
  const [visits, setVisits] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const loadCount = async () => {
      const now = Date.now();
      const lastCounted = Number(localStorage.getItem(VISIT_MARKER) || 0);
      const isNewVisit = !lastCounted || now - lastCounted >= ONE_DAY;

      // Mark immediately so React StrictMode or quick rerenders cannot
      // increment the same browser visit twice.
      if (isNewVisit) localStorage.setItem(VISIT_MARKER, String(now));

      try {
        const url = isNewVisit ? COUNTER_URL : `${COUNTER_URL}?readOnly=true`;
        const response = await fetch(url, {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Visitor counter request failed");

        const data = (await response.json()) as CounterResponse;
        const count = Number(data.value ?? data.count);
        if (!Number.isFinite(count)) throw new Error("Invalid visitor count");
        if (active) setVisits(count);
      } catch {
        if (isNewVisit) localStorage.removeItem(VISIT_MARKER);
        // Keep the footer clean if the external counter is temporarily unavailable.
      }
    };

    void loadCount();
    return () => {
      active = false;
    };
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
          {visits === null ? "…" : visits.toLocaleString("en-US")}
        </span>
      </span>
    </div>
  );
}
