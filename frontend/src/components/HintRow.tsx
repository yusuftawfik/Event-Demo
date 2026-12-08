import { ChevronDown } from "lucide-react";
import { useState } from "react";
import type { HintDTO } from "../types/game";

interface HintRowProps {
  hint: HintDTO;
  /** Current time on the server's clock, in milliseconds. */
  serverNow: number;
}

function formatRemaining(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

/**
 * One "Hint N" row with its countdown. Tapping an unlocked hint opens its text below the row.
 * A locked hint shows the time left and cannot be opened. Figma: the "Banner" rows on the Clues frame.
 */
export default function HintRow({ hint, serverNow }: HintRowProps) {
  const [open, setOpen] = useState(false);

  const unlocksAtMs = Date.parse(hint.unlocksAt);
  const remaining = Number.isNaN(unlocksAtMs) ? 0 : unlocksAtMs - serverNow;
  const unlocked = hint.unlocked;

  return (
    <div>
      <button
        type="button"
        disabled={!unlocked}
        aria-expanded={unlocked ? open : undefined}
        onClick={() => setOpen((current) => !current)}
        className="relative flex h-[38px] w-full cursor-pointer items-center rounded-card bg-brand pr-[15px] pl-[32px] text-label font-extrabold text-white shadow-lip-brand disabled:cursor-default"
      >
        <span>Hint {hint.hintOrder}</span>
        <span className="absolute left-[55.4%]">{unlocked ? "Unlocked" : formatRemaining(remaining)}</span>
        <ChevronDown
          size={30}
          strokeWidth={3}
          className={`ml-auto transition-transform ${open ? "rotate-180" : ""} ${unlocked ? "" : "opacity-50"}`}
        />
      </button>

      {open && unlocked && hint.hintText ? (
        <div className="mt-[10px] rounded-card bg-surface p-[14px] text-field font-bold text-ink shadow-lip">
          {hint.hintText}
        </div>
      ) : null}
    </div>
  );
}
