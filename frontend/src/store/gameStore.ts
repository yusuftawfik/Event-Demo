import { create } from "zustand";
import {
  fetchGameState,
  getErrorMessage,
  resetTeamProgressForTesting,
  submitRiddleAnswer,
} from "../services/api";
import type { GameStateDTO, SubmitAnswerResponse, TeamEventMessage } from "../types/game";

interface GameStoreState {
  game: GameStateDTO | null;
  loading: boolean;
  error: string | null;
  /** Most recent live event for this team (a teammate solved a riddle). */
  lastEvent: TeamEventMessage | null;
  /**
   * Server clock minus this phone's clock, in milliseconds, measured when the game state arrived.
   * Add it to Date.now() to get the server's time, so hint countdowns are right on every phone.
   */
  clockOffsetMs: number;

  fetchState: () => Promise<void>;
  /** Called by the WebSocket when /topic/team/{teamId} sends something. */
  applyTeamEvent: (event: TeamEventMessage) => void;
  /** Throws ApiError on failure so the screen can show the message. */
  submitAnswer: (riddleId: number, answer: string) => Promise<SubmitAnswerResponse>;
  /** TESTING ONLY: puts the team back at riddle 1 with 0 points. Throws ApiError on failure. */
  resetProgressForTesting: () => Promise<void>;
  reset: () => void;
}

function clockOffsetFor(game: GameStateDTO): number {
  const serverTime = Date.parse(game.serverTime);
  return Number.isNaN(serverTime) ? 0 : serverTime - Date.now();
}

export const useGameStore = create<GameStoreState>()((set) => ({
  game: null,
  loading: false,
  error: null,
  lastEvent: null,
  clockOffsetMs: 0,

  fetchState: async () => {
    set({ loading: true, error: null });
    try {
      const game = await fetchGameState();
      set({ game, clockOffsetMs: clockOffsetFor(game), loading: false });
    } catch (error) {
      set({ loading: false, error: getErrorMessage(error) });
    }
  },

  applyTeamEvent: (event) =>
    set({ game: event.gameState, clockOffsetMs: clockOffsetFor(event.gameState), lastEvent: event }),

  submitAnswer: async (riddleId, answer) => {
    const response = await submitRiddleAnswer(riddleId, answer);
    if (response.correct && response.gameState) {
      set({ game: response.gameState, clockOffsetMs: clockOffsetFor(response.gameState) });
    }
    return response;
  },

  resetProgressForTesting: async () => {
    const game = await resetTeamProgressForTesting();
    set({ game, clockOffsetMs: clockOffsetFor(game) });
  },

  reset: () => set({ game: null, loading: false, error: null, lastEvent: null, clockOffsetMs: 0 }),
}));
