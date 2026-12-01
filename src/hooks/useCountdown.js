import { useEffect, useState } from "react";

// Turn a Firestore Timestamp, a Date, or an "HH:MM" text into an end time in milliseconds.
function toEndMillis(endTime) {
  if (typeof endTime === "string") {
    const [h, m] = endTime.split(":").map(Number);
    const end = new Date();
    end.setHours(h, m, 0, 0);
    return end.getTime();
  }
  if (endTime instanceof Date) return endTime.getTime();
  return endTime.toMillis(); // Firestore Timestamp
}

export function formatCountdown(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
}

// Time left until endTime, refreshed every second.
export function useCountdown(endTime) {
  const endMs = toEndMillis(endTime);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id); // stop the timer when the component unmounts
  }, []);

  // endMs is recalculated on every render, so editing specialEndsAt in the
  // Firestore console changes the countdown straight away.
  return endMs - now;
}
