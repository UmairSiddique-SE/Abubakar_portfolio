import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// Remove legacy PWA workers and their cached app shell so browser refresh
// always requests the latest deployed files.
if ("serviceWorker" in navigator) {
  void navigator.serviceWorker.getRegistrations().then(async (registrations) => {
    await Promise.all(registrations.map((registration) => registration.unregister()));
    if ("caches" in window) {
      const cacheNames = await caches.keys();
      await Promise.all(
        cacheNames
          .filter((name) => name.startsWith("abubakar-pwa"))
          .map((name) => caches.delete(name))
      );
    }
  }).catch((error) => {
    console.warn("Could not clear legacy app cache:", error);
  });
}
