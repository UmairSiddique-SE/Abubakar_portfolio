import { Component, type ReactNode, useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import TikTokLive from "./components/TikTokLive";
import About from "./components/About";
import Squad from "./components/Squad";
import SquadTikTokProfiles from "./components/SquadTikTokProfiles";
import Faq from "./components/Faq";
import { Collab, Footer } from "./components/Community";
import { ArrowUp } from "./components/Icons";
import { useRevealObserver } from "./hooks";

type ToastItem = { id: number; msg: string };

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-ink px-6 text-center text-cream">
          <h1 className="font-display text-3xl font-bold">Abubakar Mahar Official</h1>
          <p className="mt-2 max-w-md text-sm text-fog">
            A display error occurred. Please reload the page or visit{" "}
            <a href="https://www.tiktok.com/@funnyvelog607" className="text-gold underline">
              @funnyvelog607 on TikTok
            </a>.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-gold px-5 py-2.5 text-xs font-bold text-[#09090d]"
          >
            Reload Page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function Toasts() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    let counter = 0;
    const timers: number[] = [];
    const onToast = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail;
      const id = ++counter;
      setItems((prev) => [...prev.slice(-2), { id, msg }]);
      timers.push(
        window.setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3000)
      );
    };
    window.addEventListener("ma-toast", onToast);
    return () => {
      window.removeEventListener("ma-toast", onToast);
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed bottom-20 left-1/2 z-[120] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4">
      {items.map((t) => (
        <div
          key={t.id}
          className="toast-in glass w-full rounded-2xl border-gold/40 px-5 py-3 text-center text-sm font-semibold text-cream shadow-xl"
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed bottom-6 right-5 z-[90] grid h-11 w-11 place-items-center rounded-full border border-gold/40 bg-panel text-gold shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-gold hover:text-[#09090d] ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
      }`}
    >
      <ArrowUp />
    </button>
  );
}

export default function App() {
  useRevealObserver(true);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-ink font-body text-cream antialiased">
        <Nav />
        <main>
          <Hero />
          <TikTokLive />
          <About />
          <Squad />
          <SquadTikTokProfiles />
          <Faq />
          <Collab />
        </main>
        <Footer />
        <Toasts />
        <BackToTop />
        <SpeedInsights />
        <Analytics />
      </div>
    </ErrorBoundary>
  );
}
