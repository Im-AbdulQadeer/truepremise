/**
 * Long "ago" labels for the article page: "just now", "5 hours ago", "1 day ago", "2 days ago".
 * The card labels elsewhere on the site keep the short form from data.ts ("14h ago").
 */
export function agoLong(mins: number): string {
  const m = Math.max(0, Math.floor(mins));
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"} ago`;
  if (m < 1) return "just now";
  if (m < 60) return unit(m, "minute");
  const h = Math.floor(m / 60);
  if (h < 24) return unit(h, "hour");
  const d = Math.floor(h / 24);
  if (d < 7) return unit(d, "day");
  if (d < 30) return unit(Math.floor(d / 7), "week");
  if (d < 365) return unit(Math.floor(d / 30), "month");
  return unit(Math.floor(d / 365), "year");
}

/** Same label, from a date. */
export function agoFromDate(d: Date, now = Date.now()): string {
  return agoLong((now - d.getTime()) / 60_000);
}
