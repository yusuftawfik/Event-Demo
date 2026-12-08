import { useEffect, useState } from "react";
import { useGameStore } from "../store/gameStore";

/**
 * The current time in milliseconds on the SERVER's clock, updated every second.
 * Hint countdowns use this so they are correct even if a phone's own clock is wrong.
 */
export function useServerNow(): number {
  const clockOffsetMs = useGameStore((state) => state.clockOffsetMs);
  const [phoneNow, setPhoneNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setPhoneNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return phoneNow + clockOffsetMs;
}
