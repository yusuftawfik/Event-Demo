import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import GameHeader from "../components/GameHeader";
import HintRow from "../components/HintRow";
import { useServerNow } from "../hooks/useServerNow";
import { useGameStore } from "../store/gameStore";

interface CluesPageProps {
  riddleId: number;
  onBack: () => void;
}

/**
 * Figma frame: "clues". The three hint rows with their countdowns, and the Search Zone picture
 * for the riddle. Hints unlock by themselves when their countdown ends.
 */
export default function CluesPage({ riddleId, onBack }: CluesPageProps) {
  const riddle = useGameStore((state) => state.game?.riddles.find((item) => item.id === riddleId));
  const clockOffsetMs = useGameStore((state) => state.clockOffsetMs);
  const fetchState = useGameStore((state) => state.fetchState);
  const serverNow = useServerNow();
  const [pictureMissing, setPictureMissing] = useState(false);

  // The server only sends a hint's text once its countdown has finished. When the next countdown
  // ends, ask the server again so the text shows up without the player doing anything.
  const lockedTimes = (riddle?.hints ?? [])
    .filter((hint) => !hint.unlocked)
    .map((hint) => Date.parse(hint.unlocksAt))
    .filter((time) => !Number.isNaN(time));
  const nextUnlockAt = lockedTimes.length > 0 ? Math.min(...lockedTimes) : null;

  useEffect(() => {
    if (nextUnlockAt === null) return;
    const delay = Math.max(0, nextUnlockAt - (Date.now() + clockOffsetMs)) + 800;
    const timer = window.setTimeout(() => {
      void fetchState();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [nextUnlockAt, clockOffsetMs, fetchState]);

  const backLink = (
    <button
      type="button"
      onClick={onBack}
      className="mt-[17px] flex cursor-pointer items-center gap-2 text-field font-bold text-brand"
    >
      <ArrowLeft size={22} strokeWidth={3} />
      Back to riddle
    </button>
  );

  // A locked riddle has no hints and no picture (normally you can't reach this).
  if (!riddle || riddle.status === "LOCKED") {
    return (
      <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[44px] pb-[130px]">
        <GameHeader />
        {backLink}
        <div className="mt-[17px] rounded-card bg-brand px-[18px] py-[11px] text-label font-extrabold text-white shadow-lip-brand">
          This riddle is still locked.
        </div>
      </main>
    );
  }

  const showPicture = riddle.zoneImage !== null && !pictureMissing;

  return (
    <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[44px] pb-[130px]">
      <GameHeader />
      {backLink}

      <div className="mt-[17px] flex flex-col gap-2">
        {riddle.hints.map((hint) => (
          <HintRow key={hint.id} hint={hint} serverNow={serverNow} />
        ))}
        {riddle.hints.length === 0 ? (
          <p className="text-field font-bold text-muted">This riddle has no hints.</p>
        ) : null}
      </div>

      <section className="mt-[72px] flex flex-col gap-3 rounded-pill border-2 border-white bg-surface p-[14px] shadow-card">
        <h2 className="font-mono text-label font-extrabold text-ink">Search Zone</h2>
        <div className="relative aspect-[324/280] w-full overflow-hidden rounded-card bg-zone">
          {showPicture ? (
            <img
              src={`/zones/${riddle.zoneImage}`}
              alt="Search Zone"
              className="absolute inset-0 size-full object-cover"
              onError={() => setPictureMissing(true)}
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <span className="text-field font-bold text-trail">Picture coming soon</span>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
