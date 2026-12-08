import { useEffect, useState } from "react";
import BottomNav, { type Tab } from "./components/BottomNav";
import CluesPage from "./pages/CluesPage";
import { LIVE_UPDATES, POLL_INTERVAL_MS } from "./config";
import JoiningPage from "./pages/JoiningPage";
import MapPage from "./pages/MapPage";
import RegistrationPage from "./pages/RegistrationPage";
import RiddlePage from "./pages/RiddlePage";
import ScanQrPage from "./pages/ScanQrPage";
import TeamInfoPage from "./pages/TeamInfoPage";
import { connectSocket, disconnectSocket } from "./services/socket";
import { useAuthStore } from "./store/authStore";
import { useGameStore } from "./store/gameStore";
import { useLeaderboardStore } from "./store/leaderboardStore";
import { useTeamStore } from "./store/teamStore";

/** What the Map tab is showing: the map itself, a riddle opened from it, or that riddle's clues. */
type MapView =
  | { kind: "map" }
  | { kind: "riddle"; riddleId: number }
  | { kind: "clues"; riddleId: number };

// Screen-by-screen build. Built so far: QR landing, Registration, Joining, Team Info, Map, Riddle, Clues.
export default function App() {
  const token = useAuthStore((state) => state.token);
  const player = useAuthStore((state) => state.player);
  const team = useAuthStore((state) => state.team);
  const profile = useAuthStore((state) => state.profile);
  const pendingTeamCode = useAuthStore((state) => state.pendingTeamCode);
  const clearSession = useAuthStore((state) => state.clearSession);
  const clearProfile = useAuthStore((state) => state.clearProfile);

  const [tab, setTab] = useState<Tab>("map");
  const [mapView, setMapView] = useState<MapView>({ kind: "map" });

  const loggedIn = Boolean(token && player && team);
  const teamId = team?.id ?? null;

  // While logged in: load the rankings and game state, then keep them fresh.
  // Websocket mode: the server pushes changes through a live connection (closed again on logout).
  // Polling mode (hosted on Vercel): ask the server for fresh data every few seconds.
  useEffect(() => {
    if (!loggedIn || teamId === null) return;
    void useLeaderboardStore.getState().fetchLeaderboard();
    void useGameStore.getState().fetchState();

    if (LIVE_UPDATES === "polling") {
      const timer = window.setInterval(() => {
        void useLeaderboardStore.getState().fetchLeaderboard();
        void useGameStore.getState().fetchState();
      }, POLL_INTERVAL_MS);
      return () => {
        window.clearInterval(timer);
      };
    }

    connectSocket(teamId);
    return () => {
      disconnectSocket();
    };
  }, [loggedIn, teamId]);

  // When the login is gone (logout, or the server said 401), forget everything loaded for that team.
  useEffect(() => {
    if (token) return;
    setMapView({ kind: "map" });
    useGameStore.getState().reset();
    useLeaderboardStore.getState().reset();
    useTeamStore.getState().reset();
  }, [token]);

  function logout() {
    clearSession();
    clearProfile();
  }

  function handleTabChange(next: Tab) {
    setTab(next);
    // Tapping the Map icon while already on the Map tab goes back to the map itself.
    // (Switching to Team and back keeps the riddle or clues you had open.)
    if (next === "map" && tab === "map") setMapView({ kind: "map" });
  }

  if (loggedIn) {
    let mapTab;
    if (mapView.kind === "riddle") {
      const { riddleId } = mapView;
      mapTab = (
        <RiddlePage
          riddleId={riddleId}
          onBack={() => setMapView({ kind: "map" })}
          onOpenClues={() => setMapView({ kind: "clues", riddleId })}
        />
      );
    } else if (mapView.kind === "clues") {
      const { riddleId } = mapView;
      mapTab = <CluesPage riddleId={riddleId} onBack={() => setMapView({ kind: "riddle", riddleId })} />;
    } else {
      mapTab = (
        <MapPage onOpenRiddle={(riddleId) => setMapView({ kind: "riddle", riddleId })} onLogout={logout} />
      );
    }

    return (
      <>
        {tab === "team" ? <TeamInfoPage /> : mapTab}
        <BottomNav active={tab} onChange={handleTabChange} />
      </>
    );
  }

  // Opened without a team QR code.
  if (!pendingTeamCode) {
    return <ScanQrPage />;
  }

  if (!profile) {
    return <RegistrationPage />;
  }

  return <JoiningPage teamCode={pendingTeamCode} profile={profile} />;
}
