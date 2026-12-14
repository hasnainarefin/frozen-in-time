// Dates come from env (ISO with +06:00). Used by the page AND the API routes.
export type WindowStatus = 'open' | 'upcoming' | 'closed' | 'unconfigured';
export function getWindow() {
  return { opens: Date.parse(process.env.SUBMISSION_OPENS_AT ?? ''), closes: Date.parse(process.env.SUBMISSION_CLOSES_AT ?? '') };
}
export function getStatus(now = Date.now()): WindowStatus {
  const { opens, closes } = getWindow();
  if (Number.isNaN(opens) || Number.isNaN(closes)) return 'unconfigured';
  if (now < opens) return 'upcoming';
  if (now > closes) return 'closed';
  return 'open';
}
export function formatDhaka(ms: number) {
  if (Number.isNaN(ms)) return 'to be announced';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'long', timeStyle: 'short' }).format(ms) + ' (Bangladesh time)';
}
