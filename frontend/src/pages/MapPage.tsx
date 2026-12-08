import { useMemo, useState } from "react";
import GameHeader from "../components/GameHeader";
import MascotSpot from "../components/MascotSpot";
import PathNode, { MAP_WIDTH, NODE_SIZE } from "../components/PathNode";
import { getErrorMessage } from "../services/api";
import { useGameStore } from "../store/gameStore";

// Positions from the Figma "Map" frame, measured on the 352-wide canvas.
// Node 1 (bottom) is on the left, node 2 on the right, node 3 on the left again, and so on.
const LEFT_X = 48;
const RIGHT_X = 119;
const STEP_Y = 130; // vertical distance between two nodes

interface MapPageProps {
  /** Called when a player taps a riddle node that is not locked. */
  onOpenRiddle: (riddleId: number) => void;
  /** TEMPORARY: shows a "Log out" test link at the bottom. Removed before the event. */
  onLogout?: () => void;
}

/** Figma frame: "Map". Shows the current riddle and the path of nodes, one per riddle. */
export default function MapPage({ onOpenRiddle, onLogout }: MapPageProps) {
  const game = useGameStore((state) => state.game);
  const error = useGameStore((state) => state.error);
  const resetProgressForTesting = useGameStore((state) => state.resetProgressForTesting);

  // TESTING ONLY: the "restart my progress" button (see the bottom of this page).
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);

  async function handleResetProgress() {
    setResetting(true);
    setResetError(null);
    try {
      await resetProgressForTesting();
    } catch (caught: unknown) {
      setResetError(getErrorMessage(caught));
    } finally {
      setResetting(false);
    }
  }

  const riddles = useMemo(
    () => (game ? [...game.riddles].sort((a, b) => a.orderIndex - b.orderIndex) : []),
    [game],
  );

  const count = riddles.length;
  const mapHeight = count > 0 ? (count - 1) * STEP_Y + NODE_SIZE : 0;

  // Where each node sits. Index 0 is the first riddle, at the bottom.
  const positions = riddles.map((_, index) => ({
    x: index % 2 === 0 ? LEFT_X : RIGHT_X,
    y: (count - 1 - index) * STEP_Y,
  }));

  // The dashed trail: one curve from each node up to the next one.
  const trails: string[] = [];
  for (let index = 0; index < count - 1; index++) {
    const lower = positions[index];
    const upper = positions[index + 1];
    if (!lower || !upper) continue;
    const startX = upper.x + NODE_SIZE / 2;
    const startY = upper.y + 78;
    const endX = lower.x + NODE_SIZE / 2;
    const endY = lower.y - 12;
    trails.push(`M ${startX} ${startY} C ${startX} ${startY + 16}, ${endX} ${endY - 16}, ${endX} ${endY}`);
  }

  const activeRiddle = riddles.find((riddle) => riddle.status === "ACTIVE");
  let bannerText: string;
  if (!game) {
    bannerText = error ?? "Loading...";
  } else if (game.allSolved) {
    bannerText = "Amazing! Your team solved every riddle.";
  } else {
    bannerText = activeRiddle?.promptText ?? "Your next riddle is on its way.";
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[44px] pb-[130px]">
      <GameHeader />

      <div className="mt-[27px] flex min-h-[76px] items-center rounded-card bg-brand px-[18px] py-[11px] text-label font-extrabold text-white shadow-lip-brand">
        {bannerText}
      </div>

      {count > 0 ? (
        <div
          className="relative mt-[31px] w-full"
          style={{ aspectRatio: `${MAP_WIDTH} / ${mapHeight}`, containerType: "inline-size" }}
        >
          <svg
            className="absolute inset-0 size-full"
            viewBox={`0 0 ${MAP_WIDTH} ${mapHeight}`}
            fill="none"
            aria-hidden="true"
          >
            {trails.map((path) => (
              <path
                key={path}
                d={path}
                stroke="#9a9a9a"
                strokeWidth={7}
                strokeDasharray="14 12"
                strokeLinecap="round"
              />
            ))}
          </svg>

          {riddles.map((riddle, index) => {
            const position = positions[index];
            if (!position) return null;
            return (
              <PathNode
                key={riddle.id}
                number={riddle.orderIndex}
                status={riddle.status}
                x={position.x}
                y={position.y}
                mapHeight={mapHeight}
                onSelect={riddle.status === "LOCKED" ? undefined : () => onOpenRiddle(riddle.id)}
              />
            );
          })}

          <MascotSpot mapHeight={mapHeight} />
        </div>
      ) : null}

      {import.meta.env.DEV || onLogout ? (
        <div className="mt-8 flex flex-col items-start gap-4">
          {/* TESTING ONLY. Only shown while running `npm run dev`, never in the built app. */}
          {import.meta.env.DEV ? (
            <div>
              <button
                type="button"
                onClick={() => void handleResetProgress()}
                disabled={resetting}
                className="cursor-pointer text-field font-bold text-brand underline disabled:opacity-60"
              >
                {resetting ? "Restarting..." : "Restart my team's progress (for testing)"}
              </button>
              {resetError ? <p className="mt-1 text-field font-bold text-brand">{resetError}</p> : null}
            </div>
          ) : null}

          {onLogout ? (
            <button
              type="button"
              onClick={onLogout}
              className="cursor-pointer text-field font-bold text-brand underline"
            >
              Log out and forget my details (for testing)
            </button>
          ) : null}
        </div>
      ) : null}
    </main>
  );
}
