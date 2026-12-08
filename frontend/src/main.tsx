import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/jetbrains-mono/800.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "./index.css";
import App from "./App";
import { useAuthStore } from "./store/authStore";

/**
 * Each team's QR code opens the site with the team code in the link,
 * e.g. http://<event-machine>:8080/?team=ALPHA-7K3Q
 * Remember the code, then remove it from the address bar.
 * If the person is already logged in, the link is ignored.
 */
function captureTeamCodeFromUrl(): void {
  const code = new URLSearchParams(window.location.search).get("team")?.trim();
  if (!code) return;

  if (!useAuthStore.getState().token) {
    useAuthStore.getState().setPendingTeamCode(code);
  }
  window.history.replaceState(null, "", window.location.pathname);
}

captureTeamCodeFromUrl();

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element #root not found");
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
