/**
 * How the app gets live updates.
 *
 *  "websocket": the server pushes changes instantly (best on your own computer or a local network).
 *  "polling":   the app asks the server for fresh data every few seconds. Needed when the backend is
 *               hosted on Vercel, whose containers can run as several copies that do not share a live
 *               message hub.
 *
 * It is chosen by the VITE_LIVE_UPDATES setting when the frontend is built: frontend/.env.production
 * sets "polling" (used by `npm run build` and by Vercel), and `npm run dev` uses "websocket".
 */
export const LIVE_UPDATES: "websocket" | "polling" =
  import.meta.env.VITE_LIVE_UPDATES === "polling" ? "polling" : "websocket";

/** How often the app refreshes in polling mode. */
export const POLL_INTERVAL_MS = 3000;
