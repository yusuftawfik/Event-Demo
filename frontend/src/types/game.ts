/**
 * TypeScript mirrors of the Java records in
 * backend/src/main/java/com/uni/riddle/dto/.
 *
 * Mapping used: Java Long/int -> number, String -> string, boolean -> boolean,
 * Instant -> ISO-8601 string, List<T> -> T[]. A field that the backend can send
 * as null is typed `X | null` (the backend hides secrets by sending null).
 */

/** com.uni.riddle.model.RiddleStatus */
export type RiddleStatus = "LOCKED" | "ACTIVE" | "SOLVED";

/** ErrorResponse(String error) - body of every 4xx error. */
export interface ErrorResponse {
  error: string;
}

/* ---------- Join ---------- */

/** JoinRequest(String joinCode, String nickname, String fullName, String cicId) */
export interface JoinRequest {
  joinCode: string;
  nickname: string;
  fullName: string;
  cicId: string;
}

/** JoinResponse.PlayerInfo(Long id, String nickname, boolean leader) - leader is the first person who scanned the QR */
export interface PlayerInfo {
  id: number;
  nickname: string;
  leader: boolean;
}

/** JoinResponse.TeamInfo(Long id, String name, int score, int avatar, String joinCode) */
export interface TeamInfo {
  id: number;
  name: string;
  score: number;
  avatar: number;
  joinCode: string;
}

/** JoinResponse(String token, PlayerInfo player, TeamInfo team) */
export interface JoinResponse {
  token: string;
  player: PlayerInfo;
  team: TeamInfo;
}

/* ---------- Team info ---------- */

/** TeamDetailsDTO.Member(Long id, String nickname, boolean leader) */
export interface TeamMemberDTO {
  id: number;
  nickname: string;
  leader: boolean;
}

/** TeamDetailsDTO(Long id, String name, int avatar, String joinCode, List<Member> members) - leader is listed first */
export interface TeamDetailsDTO {
  id: number;
  name: string;
  avatar: number;
  joinCode: string;
  members: TeamMemberDTO[];
}

/** TeamQrDTO(Long id, String name, int avatar, String joinCode) - for printing QR codes (organizer tool) */
export interface TeamQrDTO {
  id: number;
  name: string;
  avatar: number;
  joinCode: string;
}

/* ---------- Game state ---------- */

/**
 * HintDTO(Long id, int hintOrder, Instant unlocksAt, boolean unlocked, String hintText)
 * Hints unlock on a countdown from when the team started the riddle. Nothing is bought with points.
 * hintText is null until the countdown has finished (unlocked is true).
 */
export interface HintDTO {
  id: number;
  hintOrder: number;
  /** ISO time when this hint unlocks, in the server's clock. */
  unlocksAt: string;
  unlocked: boolean;
  hintText: string | null;
}

/**
 * RiddleDTO(...) - there is deliberately no answer field.
 *  LOCKED: title, promptText, rewardClue are null and hints is empty.
 *  ACTIVE: title and promptText visible, rewardClue null.
 *  SOLVED: rewardClue, solvedBy, solvedAt visible.
 */
export interface RiddleDTO {
  id: number;
  orderIndex: number;
  title: string | null;
  promptText: string | null;
  points: number;
  status: RiddleStatus;
  rewardClue: string | null;
  solvedBy: string | null;
  solvedAt: string | null;
  /** File name of the Search Zone picture (such as "zone-1.png"), null while the riddle is locked. */
  zoneImage: string | null;
  hints: HintDTO[];
}

/** GameStateDTO.CollectedClue(Long riddleId, int orderIndex, String title, String clue) */
export interface CollectedClue {
  riddleId: number;
  orderIndex: number;
  title: string;
  clue: string;
}

/** GameStateDTO(...) - full snapshot of one team's game. */
export interface GameStateDTO {
  teamId: number;
  teamName: string;
  score: number;
  solvedCount: number;
  totalRiddles: number;
  allSolved: boolean;
  /** The server's clock when this snapshot was built (ISO time). Used to keep countdowns correct. */
  serverTime: string;
  riddles: RiddleDTO[];
  collectedClues: CollectedClue[];
}

/* ---------- Submit answer ---------- */

/** SubmitAnswerRequest(String answer) */
export interface SubmitAnswerRequest {
  answer: string;
}

/**
 * SubmitAnswerResponse(...)
 * rewardClue and gameState are only filled when correct is true.
 */
export interface SubmitAnswerResponse {
  correct: boolean;
  message: string;
  pointsAwarded: number;
  teamScore: number;
  rewardClue: string | null;
  gameState: GameStateDTO | null;
}

/* ---------- Leaderboard ---------- */

/** TeamScoreDTO(Long teamId, String teamName, int score, int solvedCount, int avatar) */
export interface TeamScoreDTO {
  teamId: number;
  teamName: string;
  score: number;
  solvedCount: number;
  /** Team avatar number (1 to 8). */
  avatar: number;
}

/** LeaderboardMessage(List<TeamScoreDTO> rankings) - pushed to /topic/leaderboard */
export interface LeaderboardMessage {
  rankings: TeamScoreDTO[];
}

/* ---------- Team events (WebSocket) ---------- */

/** TeamEventMessage.RIDDLE_SOLVED / HINT_UNLOCKED (PROGRESS_RESET is only sent by the testing reset tool) */
export type TeamEventType = "RIDDLE_SOLVED" | "HINT_UNLOCKED" | "PROGRESS_RESET";

/** TeamEventMessage(String eventType, GameStateDTO gameState, String triggeredBy) - /topic/team/{teamId} */
export interface TeamEventMessage {
  eventType: TeamEventType;
  gameState: GameStateDTO;
  triggeredBy: string;
}
