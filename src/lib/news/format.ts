const TZ = "Europe/Vienna";

const timeFmt = new Intl.DateTimeFormat("de-AT", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const dayFmt = new Intl.DateTimeFormat("de-AT", { timeZone: TZ, day: "numeric", month: "long" });
const fullFmt = new Intl.DateTimeFormat("de-AT", {
  timeZone: TZ,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const dayKeyFmt = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });

export function formatTime(iso: string) {
  return timeFmt.format(new Date(iso));
}

/** "21:30" for today's stories, otherwise "20. November, 21:30". */
export function formatStamp(iso: string, now = new Date()) {
  const d = new Date(iso);
  if (dayKeyFmt.format(d) === dayKeyFmt.format(now)) return `${timeFmt.format(d)} Uhr`;
  return `${dayFmt.format(d)}, ${timeFmt.format(d)}`;
}

export function formatFullDate(date: Date) {
  return fullFmt.format(date);
}
