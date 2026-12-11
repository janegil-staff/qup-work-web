// test/time.test.mjs
// Norwegian time, summer time, weeks, and jobs on the week board.

import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, clock, daysRange, isoToOslo, osloDay, osloToIso, placeJobs, todayOslo, weekDays, weekNumber, weekStart } from "../src/lib/time.js";

test("Oslo time to UTC and back, winter and summer", () => {
  assert.equal(osloToIso("2027-01-05T08:00"), "2027-01-05T07:00:00.000Z"); // winter: +1
  assert.equal(osloToIso("2027-07-05T08:00"), "2027-07-05T06:00:00.000Z"); // summer: +2
  assert.equal(isoToOslo("2027-01-05T07:00:00.000Z"), "2027-01-05T08:00");
  assert.equal(isoToOslo("2027-07-05T06:00:00Z"), "2027-07-05T08:00");
  assert.equal(osloToIso("nonsense"), null);
  assert.equal(isoToOslo(null), "");
  // the summer-time changes: 28 March 2027 02:00→03:00, 31 October 2027 03:00→02:00
  assert.equal(osloToIso("2027-03-28T01:30"), "2027-03-28T00:30:00.000Z");
  assert.equal(osloToIso("2027-03-28T04:00"), "2027-03-28T02:00:00.000Z");
  assert.equal(osloToIso("2027-10-31T04:00"), "2027-10-31T03:00:00.000Z");
  for (const local of ["2027-01-05T08:00", "2027-03-28T05:15", "2027-10-31T23:59", "2027-12-31T00:00"]) assert.equal(isoToOslo(osloToIso(local)), local);
});

test("days in Oslo: late evening UTC is already tomorrow", () => {
  assert.equal(osloDay("2027-01-05T23:30:00Z"), "2027-01-06");
  assert.equal(todayOslo(new Date("2027-06-30T22:30:00Z")), "2027-07-01");
  assert.equal(clock("2027-01-05T07:00:00Z"), "08:00");
});

test("weeks start on Monday; ISO week numbers", () => {
  assert.equal(weekStart("2027-01-07"), "2027-01-04"); // a Thursday
  assert.equal(weekStart("2027-01-04"), "2027-01-04"); // a Monday
  assert.equal(weekStart("2027-01-10"), "2027-01-04"); // a Sunday
  assert.deepEqual(weekDays("2026-12-28"), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
  assert.equal(weekNumber("2027-01-04"), 1);
  assert.equal(weekNumber("2026-12-31"), 53);
  assert.equal(weekNumber("2027-06-16"), 24);
  assert.equal(addDays("2028-02-28", 1), "2028-02-29");
  assert.deepEqual(daysRange("2027-01-04", "2027-01-10"), { from: "2027-01-03T23:00:00.000Z", to: "2027-01-10T23:00:00.000Z" });
});

test("the week board: per person and day, multi-day jobs on each day, nobody's jobs apart", () => {
  const days = weekDays("2027-01-04");
  const ola = { id: "ola", name: "Ola" };
  const siv = { id: "siv", name: "Siv" };
  const jobs = [
    { number: 1, status: "scheduled", scheduledStart: osloToIso("2027-01-04T12:00"), assignees: [ola] },
    { number: 2, status: "scheduled", scheduledStart: osloToIso("2027-01-04T08:00"), scheduledEnd: osloToIso("2027-01-06T15:00"), assignees: [ola, siv] },
    { number: 3, status: "draft", scheduledStart: osloToIso("2027-01-05T08:00"), assignees: [] },
    { number: 4, status: "cancelled", scheduledStart: osloToIso("2027-01-05T08:00"), assignees: [siv] },
    { number: 5, status: "scheduled", scheduledStart: osloToIso("2027-01-07T08:00"), scheduledEnd: osloToIso("2027-01-08T00:00"), assignees: [siv] },
    { number: 6, status: "draft", assignees: [ola] },
  ];
  const cells = placeJobs(jobs, days);
  const at = (who, day) => (cells.get(`${who}|${day}`) ?? []).map((j) => j.number);
  assert.deepEqual(at("ola", "2027-01-04"), [2, 1]);
  assert.deepEqual(at("ola", "2027-01-05"), [2]);
  assert.deepEqual(at("siv", "2027-01-06"), [2]);
  assert.deepEqual(at("siv", "2027-01-07"), [5]);
  assert.deepEqual(at("siv", "2027-01-08"), [], "ends at midnight");
  assert.deepEqual(at("", "2027-01-05"), [3]);
  assert.deepEqual(at("siv", "2027-01-05"), [2], "cancelled jobs are left out");
});
