import { useAuthStore } from "../store/authStore";
import type {
  ErrorResponse,
  GameStateDTO,
  JoinRequest,
  JoinResponse,
  SubmitAnswerRequest,
  SubmitAnswerResponse,
  TeamDetailsDTO,
  TeamQrDTO,
  TeamScoreDTO,
} from "../types/game";

/** Error thrown for every failed request, with a message that is safe to show to the player. */
export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/** Turn anything that was thrown into text for the screen. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  return "Something went wrong. Please try again.";
}

const FALLBACK_MESSAGES: Record<number, string> = {
  400: "That request was not valid. Please check what you typed.",
  404: "We could not find that.",
  409: "That action was already performed. Please refresh.",
};

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as Partial<ErrorResponse>;
    if (typeof body.error === "string" && body.error.length > 0) return body.error;
  } catch {
    // The body was empty or not JSON - fall through to the generic text.
  }
  return FALLBACK_MESSAGES[response.status] ?? `Request failed (${response.status}).`;
}

async function request<T>(method: "GET" | "POST", path: string, body?: unknown, withAuth = true): Promise<T> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  if (withAuth) {
    const token = useAuthStore.getState().token;
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Cannot reach the game server. Check your connection and try again.");
  }

  // Token missing, expired or invalid: clear the session so the app returns to the Join flow.
  if (response.status === 401 && withAuth) {
    useAuthStore.getState().clearSession();
    throw new ApiError(401, "Your session has expired. Please join your team again.");
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readErrorMessage(response));
  }

  return (await response.json()) as T;
}

/** POST /api/auth/join - public, no token needed. The team code comes from the team's QR code. */
export function joinTeam(body: JoinRequest): Promise<JoinResponse> {
  return request<JoinResponse>("POST", "/api/auth/join", body, false);
}

/** GET /api/team - the logged-in player's team: banner details and members (leader first). */
export function fetchTeamDetails(): Promise<TeamDetailsDTO> {
  return request<TeamDetailsDTO>("GET", "/api/team");
}

/** GET /api/game/state */
export function fetchGameState(): Promise<GameStateDTO> {
  return request<GameStateDTO>("GET", "/api/game/state");
}

/** POST /api/game/riddles/{id}/submit */
export function submitRiddleAnswer(riddleId: number, answer: string): Promise<SubmitAnswerResponse> {
  const body: SubmitAnswerRequest = { answer };
  return request<SubmitAnswerResponse>("POST", `/api/game/riddles/${riddleId}/submit`, body);
}

/** TESTING ONLY: POST /api/dev/reset-progress puts the team back at riddle 1 with 0 points. */
export function resetTeamProgressForTesting(): Promise<GameStateDTO> {
  return request<GameStateDTO>("POST", "/api/dev/reset-progress");
}

/** TESTING / ORGANIZER TOOL: GET /api/dev/teams lists every team with its join code (only while dev tools are on). */
export function fetchTeamsForQr(): Promise<TeamQrDTO[]> {
  return request<TeamQrDTO[]>("GET", "/api/dev/teams", undefined, false);
}

/** GET /api/leaderboard - public (no login needed), teams sorted by rank, best first. */
export function fetchLeaderboardRankings(): Promise<TeamScoreDTO[]> {
  return request<TeamScoreDTO[]>("GET", "/api/leaderboard", undefined, false);
}
