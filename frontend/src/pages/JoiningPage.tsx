import { useEffect, useState } from "react";
import BannerButton from "../components/BannerButton";
import MessageBanner from "../components/MessageBanner";
import PageHeader from "../components/PageHeader";
import { getErrorMessage, joinTeam } from "../services/api";
import { useAuthStore, type PlayerProfile } from "../store/authStore";

interface JoiningPageProps {
  teamCode: string;
  profile: PlayerProfile;
}

/**
 * Runs automatically after registering with a team QR code: joins the team and saves the login.
 * Not in Figma, so it reuses the header and banner styles. The first person to join becomes leader.
 */
export default function JoiningPage({ teamCode, profile }: JoiningPageProps) {
  const setSession = useAuthStore((state) => state.setSession);
  const clearProfile = useAuthStore((state) => state.clearProfile);

  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    joinTeam({
      joinCode: teamCode,
      nickname: profile.username,
      fullName: profile.name,
      cicId: profile.cicId,
    })
      .then((response) => {
        if (!cancelled) setSession(response);
      })
      .catch((caught: unknown) => {
        if (!cancelled) setError(getErrorMessage(caught));
      });

    return () => {
      cancelled = true;
    };
  }, [attempt, teamCode, profile, setSession]);

  function retry() {
    setError(null);
    setAttempt((current) => current + 1);
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[37px] pb-10">
      <PageHeader title="Joining" />

      <div className="mt-[72px]">
        <MessageBanner>{error ?? "Joining your team..."}</MessageBanner>
      </div>

      {error ? (
        <div className="mt-[55px] flex flex-col gap-[24px]">
          <BannerButton onClick={retry}>Try again</BannerButton>
          <BannerButton onClick={clearProfile}>Edit details</BannerButton>
        </div>
      ) : null}
    </main>
  );
}
