import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { JoinResponse, PlayerInfo, TeamInfo } from "../types/game";

/** What the player typed on the Registration screen. Kept on this device only until they join. */
export interface PlayerProfile {
  name: string;
  cicId: string;
  username: string;
}

interface AuthState {
  token: string | null;
  player: PlayerInfo | null;
  team: TeamInfo | null;
  profile: PlayerProfile | null;
  /** Team code read from the QR link, kept until the player has registered and joined. */
  pendingTeamCode: string | null;

  setProfile: (profile: PlayerProfile) => void;
  setPendingTeamCode: (code: string | null) => void;
  /** Save the login and forget the pending team code. */
  setSession: (response: JoinResponse) => void;
  /** Forget the login (token, player, team). Keeps the registration profile. */
  clearSession: () => void;
  clearProfile: () => void;
}

/**
 * Saved in localStorage so an accidental page refresh during the event
 * keeps the player logged in (and keeps the QR team code if they had not finished joining).
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      player: null,
      team: null,
      profile: null,
      pendingTeamCode: null,

      setProfile: (profile) => set({ profile }),
      setPendingTeamCode: (pendingTeamCode) => set({ pendingTeamCode }),
      setSession: ({ token, player, team }) => set({ token, player, team, pendingTeamCode: null }),
      clearSession: () => set({ token: null, player: null, team: null }),
      clearProfile: () => set({ profile: null }),
    }),
    {
      name: "riddle-event-auth",
      partialize: (state) => ({
        token: state.token,
        player: state.player,
        team: state.team,
        profile: state.profile,
        pendingTeamCode: state.pendingTeamCode,
      }),
    },
  ),
);
