import { ArrowLeft } from "lucide-react";
import { useState, type FormEvent } from "react";
import BannerButton from "../components/BannerButton";
import GameHeader from "../components/GameHeader";
import TextField from "../components/TextField";
import { getErrorMessage } from "../services/api";
import { useAuthStore } from "../store/authStore";
import { useGameStore } from "../store/gameStore";

interface RiddlePageProps {
  riddleId: number;
  onBack: () => void;
  /** Opens the Clues screen (hints and Search Zone) for this riddle. */
  onOpenClues: () => void;
}

/**
 * Riddle screen (not in Figma, designed in the same style as the other screens).
 * The team leader can type and submit the answer. Other members can read the riddle.
 * When the riddle is solved, the reward clue is shown.
 */
export default function RiddlePage({ riddleId, onBack, onOpenClues }: RiddlePageProps) {
  const riddle = useGameStore((state) => state.game?.riddles.find((item) => item.id === riddleId));
  const submitAnswer = useGameStore((state) => state.submitAnswer);
  const isLeader = useAuthStore((state) => state.player?.leader ?? false);

  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [justEarned, setJustEarned] = useState<number | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = answer.trim();
    if (!riddle || !text || submitting) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const response = await submitAnswer(riddle.id, text);
      if (response.correct) {
        setJustEarned(response.pointsAwarded);
        setAnswer("");
      } else {
        setFeedback(response.message);
      }
    } catch (caught: unknown) {
      setFeedback(getErrorMessage(caught));
    } finally {
      setSubmitting(false);
    }
  }

  const backLink = (
    <button
      type="button"
      onClick={onBack}
      className="mt-[17px] flex cursor-pointer items-center gap-2 text-field font-bold text-brand"
    >
      <ArrowLeft size={22} strokeWidth={3} />
      Back to map
    </button>
  );

  // A locked riddle has no text and cannot be opened (normally you can't reach this).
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

  const solved = riddle.status === "SOLVED";

  return (
    <main className="mx-auto min-h-screen w-full max-w-[402px] bg-white px-[25px] pt-[44px] pb-[130px]">
      <GameHeader />
      {backLink}

      <div className="mt-[17px] rounded-card bg-brand px-[18px] py-[11px] text-label font-extrabold text-white shadow-lip-brand">
        <p>Riddle {riddle.orderIndex}</p>
        {riddle.title ? <p>{riddle.title}</p> : null}
      </div>

      <section className="mt-[28px] flex flex-col gap-4 rounded-pill bg-surface p-5 shadow-lip">
        <p className="text-label font-bold text-ink">{riddle.promptText}</p>
        <span className="self-start rounded-badge bg-brand px-[10px] py-[3px] text-badge font-extrabold text-white shadow-badge">
          {riddle.points} points
        </span>
      </section>

      {solved ? (
        <>
          {justEarned !== null ? (
            <div className="mt-[28px] rounded-card bg-brand px-[18px] py-[11px] text-label font-extrabold text-white shadow-lip-brand">
              Correct! +{justEarned} points
            </div>
          ) : null}

          <section className="mt-[28px] flex flex-col gap-2 rounded-pill bg-surface p-5 shadow-lip">
            <h2 className="text-section font-extrabold text-ink">Clue</h2>
            <p className="text-label font-bold text-ink">{riddle.rewardClue}</p>
            {riddle.solvedBy ? (
              <p className="text-field font-bold text-muted">Solved by {riddle.solvedBy}</p>
            ) : null}
          </section>

          <div className="mt-[28px]">
            <BannerButton onClick={onBack}>Back to map</BannerButton>
          </div>
        </>
      ) : isLeader ? (
        <form onSubmit={handleSubmit} noValidate className="mt-[28px]">
          <TextField
            label="Your answer"
            placeholder="Type your answer"
            autoComplete="off"
            autoCapitalize="none"
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value);
              if (feedback) setFeedback(null);
            }}
            error={feedback ?? undefined}
          />
          <div className="mt-[28px]">
            <BannerButton type="submit" disabled={submitting || answer.trim().length === 0}>
              {submitting ? "Checking..." : "Submit"}
            </BannerButton>
          </div>
        </form>
      ) : (
        <p className="mt-[28px] text-label font-bold text-ink">
          Only your team leader can submit answers. Work it out together and tell them your answer!
        </p>
      )}

      <div className="mt-[28px]">
        <BannerButton onClick={onOpenClues}>Hints</BannerButton>
      </div>
    </main>
  );
}
