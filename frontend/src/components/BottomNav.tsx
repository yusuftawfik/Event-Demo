import { Map as MapIcon, Users } from "lucide-react";
import type { ReactNode } from "react";

export type Tab = "map" | "team";

interface BottomNavProps {
  active: Tab;
  onChange: (tab: Tab) => void;
}

interface NavTileProps {
  label: string;
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}

function NavTile({ label, selected, onClick, children }: NavTileProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={selected ? "page" : undefined}
      onClick={onClick}
      className={`flex h-[58px] w-[62px] cursor-pointer items-center justify-center rounded-tile border-3 ${
        selected ? "border-brand-dark text-brand" : "border-ink text-ink"
      }`}
    >
      {children}
    </button>
  );
}

/**
 * Bottom bar with the Map and Team icons. The selected tile gets the dark-red border.
 * Figma: "bottom nav". The icons are stand-ins for the Figma treasure-map and group icons.
 */
export default function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav className="fixed inset-x-0 bottom-[22px] mx-auto w-full max-w-[402px] px-[25px]">
      <div className="flex h-[77px] items-center justify-between rounded-pill bg-surface px-[63px] shadow-lip">
        <NavTile label="Map" selected={active === "map"} onClick={() => onChange("map")}>
          <MapIcon size={36} strokeWidth={2} />
        </NavTile>
        <NavTile label="Team" selected={active === "team"} onClick={() => onChange("team")}>
          <Users size={36} strokeWidth={2} />
        </NavTile>
      </div>
    </nav>
  );
}
