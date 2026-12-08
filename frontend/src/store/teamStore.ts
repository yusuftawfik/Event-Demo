import { create } from "zustand";
import { fetchTeamDetails, getErrorMessage } from "../services/api";
import type { TeamDetailsDTO } from "../types/game";

interface TeamState {
  details: TeamDetailsDTO | null;
  loading: boolean;
  error: string | null;

  fetchTeam: () => Promise<void>;
  reset: () => void;
}

/** The team banner and member list shown on the Team Info screen. */
export const useTeamStore = create<TeamState>()((set) => ({
  details: null,
  loading: false,
  error: null,

  fetchTeam: async () => {
    set({ loading: true, error: null });
    try {
      const details = await fetchTeamDetails();
      set({ details, loading: false });
    } catch (error) {
      set({ loading: false, error: getErrorMessage(error) });
    }
  },

  reset: () => set({ details: null, loading: false, error: null }),
}));
