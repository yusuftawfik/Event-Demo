import { Printer } from "lucide-react";
import { toDataURL } from "qrcode";
import { useEffect, useState } from "react";
import Avatar from "../components/Avatar";
import TextField from "../components/TextField";
import { fetchTeamsForQr, getErrorMessage } from "../services/api";
import type { TeamQrDTO } from "../types/game";

/**
 * Organizer tool (not part of the player app): one printable card per team with its QR code.
 * Open it at /qr-codes.html. It only works while app.dev-tools.enabled is true on the backend,
 * because team join codes are secret. Turn the dev tools off before the event.
 */
export default function QrCodesPage() {
  const [teams, setTeams] = useState<TeamQrDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // The address phones will open. It must be reachable from the players' phones, so "localhost" is no good.
  const [address, setAddress] = useState(() => window.location.origin);
  const [images, setImages] = useState<Record<string, string>>({});

  useEffect(() => {
    let cancelled = false;
    fetchTeamsForQr()
      .then((list) => {
        if (cancelled) return;
        setTeams(list);
        setLoading(false);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError(getErrorMessage(caught));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const base = address.trim().replace(/\/+$/, "");

  function linkFor(team: TeamQrDTO): string {
    return `${base}/?team=${encodeURIComponent(team.joinCode)}`;
  }

  // Redraw the QR codes whenever the teams or the address change.
  useEffect(() => {
    let cancelled = false;
    const cleanBase = address.trim().replace(/\/+$/, "");

    Promise.all(
      teams.map(async (team) => {
        const link = `${cleanBase}/?team=${encodeURIComponent(team.joinCode)}`;
        const dataUrl = await toDataURL(link, { margin: 1, width: 600, errorCorrectionLevel: "M" });
        return [String(team.id), dataUrl] as const;
      }),
    )
      .then((entries) => {
        if (!cancelled) setImages(Object.fromEntries(entries));
      })
      .catch(() => {
        if (!cancelled) setError("Could not draw the QR codes.");
      });

    return () => {
      cancelled = true;
    };
  }, [teams, address]);

  const looksLikeLocalhost = /localhost|127\.0\.0\.1/i.test(address);

  return (
    <main className="mx-auto min-h-screen w-full max-w-[60rem] bg-white p-6">
      <div className="print:hidden">
        <h1 className="text-title font-extrabold text-brand">Team QR codes</h1>
        <p className="mt-2 text-field font-bold text-ink">
          Type the address that players&rsquo; phones use to reach the event machine, then print this page. Each
          card&rsquo;s QR code opens the game for that team; the first person to scan it becomes the team leader.
        </p>

        <div className="mt-6 max-w-[28rem]">
          <TextField
            label="Event address"
            placeholder="http://192.168.1.20:8080"
            autoComplete="off"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </div>

        {looksLikeLocalhost ? (
          <p className="mt-4 text-field font-bold text-brand">
            Phones cannot open &ldquo;localhost&rdquo;. Type the event machine&rsquo;s network address, for example
            http://192.168.1.20:8080
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => window.print()}
          disabled={teams.length === 0}
          className="mt-6 flex cursor-pointer items-center gap-2 rounded-card bg-brand px-6 py-3 text-label font-extrabold text-white shadow-lip-brand disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Printer size={22} strokeWidth={2.5} />
          Print
        </button>
      </div>

      {loading ? <p className="mt-8 text-label font-bold text-muted print:hidden">Loading teams...</p> : null}

      {error ? (
        <p className="mt-8 text-label font-bold text-brand print:hidden">
          {error} This page only works while app.dev-tools.enabled is true on the backend.
        </p>
      ) : null}

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 print:mt-0 print:grid-cols-2 print:gap-4">
        {teams.map((team) => {
          const image = images[String(team.id)];
          return (
            <section
              key={team.id}
              className="flex break-inside-avoid flex-col items-center gap-3 rounded-pill bg-surface p-5 shadow-lip"
            >
              <div className="flex items-center gap-3">
                <Avatar size={56} number={team.avatar} />
                <h2 className="text-section font-extrabold text-brand">{team.name}</h2>
              </div>
              {image ? (
                <img src={image} alt={`QR code for ${team.name}`} className="w-full max-w-[18rem] rounded-card bg-white" />
              ) : (
                <div className="aspect-square w-full max-w-[18rem] rounded-card bg-white" />
              )}
              <p className="break-all text-center text-sm font-bold text-muted">{linkFor(team)}</p>
            </section>
          );
        })}
      </div>
    </main>
  );
}
