import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/800.css";
import "./index.css";
import QrCodesPage from "./pages/QrCodesPage";

// Entry point of the organizer's QR printing page (qr-codes.html). Not part of the player app.
const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element #root not found");
}

createRoot(container).render(
  <StrictMode>
    <QrCodesPage />
  </StrictMode>,
);
