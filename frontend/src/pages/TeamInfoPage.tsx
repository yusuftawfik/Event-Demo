import { useEffect } from "react";
import Avatar from "../components/Avatar";
import GameHeader from "../components/GameHeader";
import { useAuthStore } from "../store/authStore";
import { useTeamStore } from "../store/teamStore";

/**
 * Figma frame: "Team info". The "Elect Leader" button from the design is left out on purpose:
 * the leader is now the first person who scanned the team's QR code.
 */
export default function TeamInfoPage() {
  const team = useAuthStore((state) => state.team);
  const details = useTeamStore((state) => state.details);
  const loading = useTeamStore((state) => state.loading);
  const error = useTeamStore((state) => state.error);
  const fetchTeam = useTeamStore((state) => state.fetchTeam);

  useEffect(() => {
    void fetchTeam();
  }, [fetchTeam]);

  // The banner can show right away from the login data; the member list comes from the server.
  const name = details?.name ?? team?.name ?? "";
  const avatar = details?.avatar ?? team?.avatar;
  const code = details?.joinCode ?? team?.joinCode ?? "";
  const members = details?.members ?? [];

  return (
    <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[44px] pb-[130px]">
      <GameHeader />

      <section className="mt-[17px] flex h-[76px] items-center rounded-card bg-brand px-[17px] shadow-lip-brand">
        <Avatar size={63} number={avatar} />
        <div className="mr-[15px] ml-[20px] h-[60px] w-[2px] shrink-0 bg-white" />
        <div className="min-w-0">
          <p className="truncate text-label font-extrabold text-white">{name}</p>
          <p className="truncate text-label font-extrabold text-white">{code}</p>
        </div>
      </section>

      <section className="mt-[28px] flex flex-col gap-4 rounded-pill bg-surface p-5 shadow-lip">
        <h2 className="text-section font-extrabold text-ink">Members</h2>

        <ul className="flex flex-col gap-[10px]">
          {members.map((member) => (
            <li key={member.id} className="flex items-center gap-[14px]">
              <Avatar size={44} />
              <span className="min-w-0 truncate text-label font-bold text-ink">{member.nickname}</span>
              {member.leader ? (
                <span className="shrink-0 rounded-badge bg-brand px-[10px] py-[3px] text-badge font-extrabold text-white shadow-badge">
                  Leader
                </span>
              ) : null}
            </li>
          ))}
        </ul>

        {loading && members.length === 0 ? (
          <p className="text-field font-bold text-muted">Loading members...</p>
        ) : null}
        {error ? <p className="text-field font-bold text-brand">{error}</p> : null}
      </section>
    </main>
  );
}
