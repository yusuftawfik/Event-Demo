export type BackendStatus = "checking" | "online" | "offline";

/**
 * Placeholder connectivity check. Any HTTP response (even 401/403 from
 * Spring Security) proves the backend is reachable through the proxy;
 * only a network failure counts as offline.
 */
export async function checkBackend(): Promise<BackendStatus> {
  try {
    await fetch("/api/leaderboard", { method: "GET" });
    return "online";
  } catch {
    return "offline";
  }
}
