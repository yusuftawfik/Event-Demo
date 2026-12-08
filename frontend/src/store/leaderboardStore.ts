import { create } from "zustand";
import { fetchLeaderboardRankings, getErrorMessage } from "../services/api";
import type { TeamScoreDTO } from "../types/game";

interface LeaderboardState {
  rankings: TeamScoreDTO[];
  loading: boolean;
  error: string | null;

  /** Initial load over REST. */
  fetchLeaderboard: () => Promise<void>;
  /** Called by the WebSocket when /topic/leaderboard sends new rankings. */
  setRankings: (rankings: TeamScoreDTO[]) => void;
  reset: () => void;
}

export const useLeaderboardStore = create<LeaderboardState>()((set) => ({
  rankings: [],
  loading: false,
  error: null,

  fetchLeaderboard: async () => {
    set({ loading: true, error: null });
    try {
      const rankings = await fetchLeaderboardRankings();
      set({ rankings, loading: false });
    } catch (error) {
      set({ loading: false, error: getErrorMessage(error) });
    }
  },

  setRankings: (rankings) => set({ rankings, error: null }),

  reset: () => set({ rankings: [], loading: false, error: null }),
}));

/** This team's position in the rankings (1 = first place), or null until the rankings have loaded. */
export function useTeamRank(teamId: number | null): number | null {
  return useLeaderboardStore((state) => {
    if (teamId === null) return null;
    const index = state.rankings.findIndex((entry) => entry.teamId === teamId);
    return index === -1 ? null : index + 1;
  });
}
