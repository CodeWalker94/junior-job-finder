import { expect, test } from "vitest";
import type { Job } from "@/types/types";
import { fixtureEntries, fixtureJob } from "../../../data/fixtures/entries";
import { buildCriteria } from "./criteria";
import { rankEntries, scoreEntry } from "./score";

const criteria = buildCriteria("FL");

// A real job shape with only the fields a test cares about changed.
const makeJob = (changes: Partial<Job>): Job => ({ ...fixtureJob, ...changes });

const findScored = (entryId: string) => rankEntries(fixtureEntries, criteria).find((scored) => scored.entry.id === entryId);

test("a junior posting ranks above a senior one", () => {
  const rankedIds = rankEntries(fixtureEntries, criteria).map((scored) => scored.entry.id);

  expect(rankedIds.indexOf("ashby:northwind-frontend")).toBeLessThan(rankedIds.indexOf("remoteok:880011"));
});

test("a senior posting is ranked lower, never removed", () => {
  const globex = findScored("remoteok:880011");

  expect(globex?.score).toBe(-4);
  expect(globex?.gatedOutBy).toBeUndefined();
});

test("a failed US gate removes the job and keeps the reason", () => {
  const canadaJob = makeJob({ locationText: "Remote - Canada" });

  expect(scoreEntry(canadaJob, criteria).gatedOutBy).toContain("Canada");
});

test("an unclear location is kept, not removed", () => {
  const unclearJob = makeJob({ locationText: "Anywhere", description: "Build landing pages." });

  expect(scoreEntry(unclearJob, criteria).gatedOutBy).toBeUndefined();
});

test("every point comes with a reason that adds up to the score", () => {
  const northwind = findScored("ashby:northwind-frontend");
  const reasonTotal = northwind?.reasons.reduce((total, reason) => total + reason.weight, 0);

  expect(northwind?.score).toBe(18);
  expect(reasonTotal).toBe(18);
});

test("a tie goes to the newest posting", () => {
  const rankedIds = rankEntries(fixtureEntries, criteria).map((scored) => scored.entry.id);

  // Northwind (posted Dec 14) and Contoso (Dec 13, "Web Developer I") both score 18.
  expect(rankedIds.indexOf("ashby:northwind-frontend")).toBeLessThan(rankedIds.indexOf("greenhouse:5550101"));
});
