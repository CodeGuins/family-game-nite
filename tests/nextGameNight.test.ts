import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { getNextGameNight } from "@/lib/nextGameNight";

// Game night is Thursday 6:00 PM America/Denver: 01:00Z Friday in winter
// (MST, UTC-7) and 00:00Z Friday in summer (MDT, UTC-6). These assertions
// hold whatever time zone the machine running the tests is in.
const next = (iso: string) => getNextGameNight(new Date(iso)).toISOString();

describe("getNextGameNight (America/Denver)", () => {
  test("earlier in the week → this Thursday", () => {
    // Tue Dec 15 2026, 5:00 AM MST
    assert.equal(next("2026-12-15T12:00:00Z"), "2026-12-18T01:00:00.000Z");
  });

  test("Thursday before 6 PM → tonight", () => {
    // Thu Dec 17, 4:30 PM MST
    assert.equal(next("2026-12-17T23:30:00Z"), "2026-12-18T01:00:00.000Z");
  });

  test("Thursday at or after 6 PM → next week", () => {
    assert.equal(next("2026-12-18T01:00:00Z"), "2026-12-25T01:00:00.000Z"); // exactly 6:00 PM
    assert.equal(next("2026-12-18T01:30:00Z"), "2026-12-25T01:00:00.000Z"); // 6:30 PM
  });

  test("uses Denver's date, not UTC's: Thursday evening in Denver is already Friday in UTC", () => {
    // Thu Dec 17, 5:59 PM MST = Fri 00:59Z
    assert.equal(next("2026-12-18T00:59:00Z"), "2026-12-18T01:00:00.000Z");
  });

  test("summer time (MDT)", () => {
    // Mon Jul 13 2026, noon MDT → Thu Jul 16, 6 PM MDT
    assert.equal(next("2026-07-13T18:00:00Z"), "2026-07-17T00:00:00.000Z");
  });

  test("across the fall-back DST change", () => {
    // Thu Oct 29 2026, 6:00 PM MDT exactly → following Thu Nov 5, 6 PM MST
    assert.equal(next("2026-10-30T00:00:00Z"), "2026-11-06T01:00:00.000Z");
  });

  test("across the spring-forward DST change", () => {
    // Sat Mar 7 2026 (MST) → Thu Mar 12, 6 PM MDT (DST starts Mar 8)
    assert.equal(next("2026-03-07T19:00:00Z"), "2026-03-13T00:00:00.000Z");
  });
});
