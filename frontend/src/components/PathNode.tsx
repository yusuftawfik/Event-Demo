import { Check } from "lucide-react";
import type { RiddleStatus } from "../types/game";

/** Size of one node in the Figma design (73 wide, 66 tall coin plus 7 of "thickness" below). */
export const NODE_SIZE = 73;
/** The Map is drawn on a 352-wide canvas, as in Figma. Everything is scaled to the phone's width. */
export const MAP_WIDTH = 352;

const TOP_HEIGHT_PCT = (66 / 73) * 100;
const BASE_OFFSET_PCT = (7 / 73) * 100;

const COLORS: Record<RiddleStatus, { top: string; base: string }> = {
  ACTIVE: { top: "bg-brand", base: "bg-brand-dark" },
  SOLVED: { top: "bg-brand-dark", base: "bg-brand-deep" },
  LOCKED: { top: "bg-locked", base: "bg-locked-dark" },
};

interface PathNodeProps {
  number: number;
  status: RiddleStatus;
  /** Position of the node's top-left corner on the map canvas, in Figma pixels. */
  x: number;
  y: number;
  mapHeight: number;
  /** Called when the node is tapped. Leave out for a node that cannot be opened (locked). */
  onSelect?: (() => void) | undefined;
}

/**
 * One stop on the map. Red = the riddle you are on, grey = locked.
 * A solved riddle (not in Figma) is a dark red coin with a check mark.
 * Figma: "Node 1" to "Node 4".
 */
export default function PathNode({ number, status, x, y, mapHeight, onSelect }: PathNodeProps) {
  const colors = COLORS[status];

  return (
    <button
      type="button"
      aria-label={`Riddle ${number}`}
      disabled={!onSelect}
      onClick={onSelect}
      className="absolute block cursor-pointer p-0 disabled:cursor-default"
      style={{
        left: `${(x / MAP_WIDTH) * 100}%`,
        top: `${(y / mapHeight) * 100}%`,
        width: `${(NODE_SIZE / MAP_WIDTH) * 100}%`,
        aspectRatio: "1 / 1",
      }}
    >
      <span
        className={`absolute inset-x-0 block rounded-full ${colors.base}`}
        style={{ top: `${BASE_OFFSET_PCT}%`, height: `${TOP_HEIGHT_PCT}%` }}
      />
      <span
        className={`absolute inset-x-0 top-0 flex items-center justify-center rounded-full font-extrabold text-white ${colors.top}`}
        style={{ height: `${TOP_HEIGHT_PCT}%`, fontSize: `${(28 / MAP_WIDTH) * 100}cqw` }}
      >
        {status === "SOLVED" ? <Check size="48%" strokeWidth={3.5} /> : number}
      </span>
    </button>
  );
}
