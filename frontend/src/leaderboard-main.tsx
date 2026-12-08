import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "./index.css";
import LeaderboardPage from "./pages/LeaderboardPage";

// Entry point of the separate leaderboard site (leaderboard.html). No login, no player app.
const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element #root not found");
}

createRoot(container).render(
  <StrictMode>
    <LeaderboardPage />
  </StrictMode>,
);
