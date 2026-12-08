import { useAuthStore } from "../store/authStore";
import { useTeamRank } from "../store/leaderboardStore";
import Avatar from "./Avatar";

/**
 * Header used on the game screens (Map, Clues, Team Info): CIC logo on the left,
 * the team's rank (such as "#25") and the team avatar on the right.
 * Figma: "Header" on the Map / Team info frames.
 */
export default function GameHeader() {
  const team = useAuthStore((state) => state.team);
  const rank = useTeamRank(team?.id ?? null);

  return (
    <header className="flex h-[69px] w-full items-center justify-between overflow-hidden rounded-pill bg-surface pr-[15px] pl-[6px] shadow-lip">
      <img
        src="/cic-logo.png"
        alt="Canadian International College"
        className="h-[32px] w-[85px] shrink-0 object-cover"
      />
      <div className="flex items-center gap-1.5">
        <span className="text-rank font-extrabold text-accent-pink">{rank === null ? "#-" : `#${rank}`}</span>
        <Avatar size={44} number={team?.avatar} />
      </div>
    </header>
  );
}
