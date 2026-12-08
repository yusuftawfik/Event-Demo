import { Trophy } from "lucide-react";
import { useEffect } from "react";
import Avatar from "../components/Avatar";
import { LIVE_UPDATES, POLL_INTERVAL_MS } from "../config";
import { connectLeaderboardSocket, disconnectLeaderboardSocket } from "../services/socket";
import { useLeaderboardStore } from "../store/leaderboardStore";

/** How often the page reloads the rankings by itself, as a safety net next to the live feed. */
const REFRESH_EVERY_MS = 30_000;

/**
 * The public leaderboard for the organizers' big screen (not in Figma, designed in the same style).
 * Open it at /leaderboard.html. No login. It updates live whenever a team scores, and sizes itself
 * to the screen (the page's text size follows the screen width, see leaderboard.html).
 */
export default function LeaderboardPage() {
  const rankings = useLeaderboardStore((state) => state.rankings);
  const loading = useLeaderboardStore((state) => state.loading);
  const error = useLeaderboardStore((state) => state.error);
  const fetchLeaderboard = useLeaderboardStore((state) => state.fetchLeaderboard);

  useEffect(() => {
    void fetchLeaderboard();

    // Polling mode (hosted on Vercel): refresh every few seconds, no live connection.
    if (LIVE_UPDATES === "polling") {
      const pollTimer = window.setInterval(() => {
        void fetchLeaderboard();
      }, POLL_INTERVAL_MS);
      return () => {
        window.clearInterval(pollTimer);
      };
    }

    connectLeaderboardSocket();
    const timer = window.setInterval(() => {
      void fetchLeaderboard();
    }, REFRESH_EVERY_MS);

    return () => {
      window.clearInterval(timer);
      disconnectLeaderboardSocket();
    };
  }, [fetchLeaderboard]);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[110rem] bg-white px-8 py-6">
      <header className="flex items-center justify-between overflow-hidden rounded-pill bg-surface px-8 py-3 shadow-lip">
        <h1 className="text-4xl font-extrabold text-brand">Leaderboard</h1>
        <img
          src="/cic-logo.png"
          alt="Canadian International College"
          className="h-12 w-32 shrink-0 object-cover"
        />
      </header>

      {rankings.length === 0 ? (
        <div className="mt-8 rounded-card bg-brand px-6 py-4 text-2xl font-extrabold text-white shadow-lip-brand">
          {loading ? "Loading..." : (error ?? "No teams yet.")}
        </div>
      ) : (
        <ol className={`mt-8 ${rankings.length > 8 ? "xl:columns-2 xl:gap-x-10" : ""}`}>
          {rankings.map((team, index) => {
            const rank = index + 1;
            return (
              <li
                key={team.teamId}
                className="mb-4 flex break-inside-avoid items-center gap-5 rounded-card bg-brand px-5 py-3 text-white shadow-lip-brand"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-white text-3xl font-extrabold text-brand">
                  {rank}
                </span>
                <Avatar size="3.5rem" number={team.avatar} />
                <span className="min-w-0 flex-1 truncate text-3xl font-extrabold">{team.teamName}</span>
                {rank === 1 ? <Trophy className="size-9 shrink-0" strokeWidth={2.5} aria-label="First place" /> : null}
                <span className="shrink-0 text-xl font-bold">{team.solvedCount} solved</span>
                <span className="w-36 shrink-0 text-right text-4xl font-extrabold">
                  {team.score}
                  <span className="ml-1 text-xl font-bold">pts</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </main>
  );
}
