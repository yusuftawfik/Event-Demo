import { Client, type IMessage } from "@stomp/stompjs";
import { useGameStore } from "../store/gameStore";
import { useLeaderboardStore } from "../store/leaderboardStore";
import type { LeaderboardMessage, TeamEventMessage } from "../types/game";

/**
 * Live updates over STOMP. The backend (WebSocketConfig.java) exposes a plain
 * WebSocket at /ws, so we use the native WebSocket, no SockJS needed.
 *
 *  /topic/leaderboard     -> { rankings: TeamScoreDTO[] }
 *  /topic/team/{teamId}   -> { eventType, gameState, triggeredBy }
 *
 * Two kinds of connection:
 *  - connectSocket(teamId): the player app (leaderboard feed + the player's own team feed).
 *  - connectLeaderboardSocket(): the public leaderboard site (leaderboard feed only).
 */

let teamClient: Client | null = null;
let connectedTeamId: number | null = null;
let boardClient: Client | null = null;

function brokerUrl(): string {
  const scheme = window.location.protocol === "https:" ? "wss" : "ws";
  return `${scheme}://${window.location.host}/ws`;
}

function parseJson<T>(message: IMessage): T | null {
  try {
    return JSON.parse(message.body) as T;
  } catch {
    console.warn("Ignored a live update that was not valid JSON.");
    return null;
  }
}

function subscribeToLeaderboard(client: Client): void {
  client.subscribe("/topic/leaderboard", (message) => {
    const body = parseJson<LeaderboardMessage>(message);
    if (body) useLeaderboardStore.getState().setRankings(body.rankings);
  });
}

/**
 * Builds a connection that retries by itself. `subscribe` runs on every (re)connect.
 * After a dropped connection we may have missed updates, so `resync` runs on reconnects only.
 */
function createClient(subscribe: (client: Client) => void, resync: () => void): Client {
  let hasConnectedBefore = false;

  const client = new Client({
    brokerURL: brokerUrl(),
    reconnectDelay: 3000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,

    onConnect: () => {
      subscribe(client);
      if (hasConnectedBefore) resync();
      hasConnectedBefore = true;
    },

    onStompError: (frame) => {
      console.warn("Live updates error:", frame.headers.message);
    },
    onWebSocketError: () => {
      console.warn("Live updates connection problem, retrying...");
    },
  });

  return client;
}

/** Player app: connect once for the logged-in team. Safe to call again for the same team. */
export function connectSocket(teamId: number): void {
  if (teamClient && connectedTeamId === teamId) return;
  disconnectSocket();

  const next = createClient(
    (client) => {
      subscribeToLeaderboard(client);
      client.subscribe(`/topic/team/${teamId}`, (message) => {
        const body = parseJson<TeamEventMessage>(message);
        if (body) useGameStore.getState().applyTeamEvent(body);
      });
    },
    () => {
      void useGameStore.getState().fetchState();
      void useLeaderboardStore.getState().fetchLeaderboard();
    },
  );

  teamClient = next;
  connectedTeamId = teamId;
  next.activate();
}

/** Close the player app's live connection (on logout or when the page closes). */
export function disconnectSocket(): void {
  if (teamClient) {
    void teamClient.deactivate();
  }
  teamClient = null;
  connectedTeamId = null;
}

/** Leaderboard site: listen to the public rankings feed only. Safe to call again. */
export function connectLeaderboardSocket(): void {
  if (boardClient) return;

  const next = createClient(subscribeToLeaderboard, () => {
    void useLeaderboardStore.getState().fetchLeaderboard();
  });

  boardClient = next;
  next.activate();
}

export function disconnectLeaderboardSocket(): void {
  if (boardClient) {
    void boardClient.deactivate();
  }
  boardClient = null;
}
