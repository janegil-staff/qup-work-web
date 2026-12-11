// src/lib/time.js
// Dates and times in Norwegian time (Europe/Oslo), whatever time zone the server runs in.
// Forms use "YYYY-MM-DDTHH:mm" (datetime-local) in Oslo time; the API uses ISO in UTC.
// Days are "YYYY-MM-DD" strings, weeks start on Monday.

const ZONE = "Europe/Oslo";
const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });

function parts(ms) {
  const p = Object.fromEntries(fmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { year: +p.year, month: +p.month, day: +p.day, hour: +p.hour, minute: +p.minute, second: +p.second };
}
/** Minutes Oslo is ahead of UTC at that moment (60 in winter, 120 in summer). */
function offsetMinutes(ms) {
  const p = parts(ms);
  return (Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 60000;
}
const pad = (n) => String(n).padStart(2, "0");

/** "2027-01-05T08:00" in Oslo time → "2027-01-05T07:00:00.000Z"; null for anything else. */
export function osloToIso(local) {
  const m = String(local ?? "").match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!m) return null;
  const naive = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  let t = naive - offsetMinutes(naive) * 60000;
  const again = naive - offsetMinutes(t) * 60000; // across a summer-time change
  if (again !== t) t = again;
  return new Date(t).toISOString();
}

/** ISO → "2027-01-05T08:00" in Oslo time, for a datetime-local field. */
export function isoToOslo(iso) {
  if (!iso) return "";
  const p = parts(new Date(iso).getTime());
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`;
}

/** The Oslo day of a moment: "2027-01-05". */
export const osloDay = (iso) => (iso ? isoToOslo(iso).slice(0, 10) : "");

/** Today in Oslo. */
export const todayOslo = (now = new Date()) => osloDay(now.toISOString());

export function addDays(day, n) {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** The Monday of the week the day is in. */
export function weekStart(day) {
  const [y, m, d] = day.split("-").map(Number);
  const weekday = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7; // Monday 0
  return addDays(day, -weekday);
}

export const weekDays = (monday) => Array.from({ length: 7 }, (_, i) => addDays(monday, i));

/** The ISO week number (as Norwegian calendars count). */
export function weekNumber(day) {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  t.setUTCDate(t.getUTCDate() + 3 - ((t.getUTCDay() + 6) % 7));
  const firstThursday = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  return 1 + Math.round(((t - firstThursday) / 86400000 - 3 + ((firstThursday.getUTCDay() + 6) % 7)) / 7);
}

/** From the start of the first day to the start of the day after the last, as ISO. */
export const daysRange = (first, last) => ({ from: osloToIso(`${first}T00:00`), to: osloToIso(`${addDays(last, 1)}T00:00`) });

/** "08:00" in Oslo time. */
export const clock = (iso) => (iso ? isoToOslo(iso).slice(11, 16) : "");

/**
 * Jobs on a week board: rows for people (and one for jobs nobody is on), a cell per day.
 * A job spanning several days shows on each of them.
 * @returns {Map<string, object[]>} key "personId|day" (personId "" for nobody), jobs by start time
 */
export function placeJobs(jobs, days) {
  const cells = new Map();
  const add = (key, job) => (cells.get(key) ?? cells.set(key, []).get(key)).push(job);
  for (const job of jobs) {
    if (!job.scheduledStart || job.status === "cancelled") continue;
    const first = osloDay(job.scheduledStart);
    // an end exactly at midnight belongs to the day before
    const last = job.scheduledEnd ? osloDay(new Date(new Date(job.scheduledEnd).getTime() - 1).toISOString()) : first;
    const people = job.assignees?.length ? job.assignees.map((p) => p.id ?? p) : [""];
    for (const day of days) {
      if (day < first || day > last) continue;
      for (const person of people) add(`${person}|${day}`, job);
    }
  }
  for (const list of cells.values()) list.sort((a, b) => String(a.scheduledStart).localeCompare(String(b.scheduledStart)));
  return cells;
}
