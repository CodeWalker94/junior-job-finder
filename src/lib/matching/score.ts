import type { Criterion, Entry } from "@/types/types";

// One line of the "why" list: +4 Junior title, "Junior" in the title.
export type Reason = {
  name: string;
  weight: number;
  evidence: string;
};

export type ScoredEntry = {
  entry: Entry;
  score: number;
  reasons: Reason[];
  gatedOutBy?: string; // evidence from the gate that failed. Set = removed from the main list
};

/** Runs every criterion on one entry. Gates decide in or out, suggestions that pass add their weight. */
export const scoreEntry = (entry: Entry, criteria: Criterion[]): ScoredEntry => {
  let score = 0;
  const reasons: Reason[] = [];
  let gatedOutBy: string | undefined;

  for (const criterion of criteria) {
    const { result, evidence } = criterion.test(entry);

    // A failed gate removes the entry. Braces matter: without them, continue would run on every rule.
    if (criterion.mode === "gate" && result === "fail") {
      gatedOutBy = evidence;
      continue;
    }

    // Fail and unknown add nothing. Penalties are negative weights that fire on a pass.
    if (criterion.mode === "suggestion" && result === "pass") {
      score += criterion.weight;
      reasons.push({ name: criterion.name, weight: criterion.weight, evidence });
    }
  }

  return { entry, score, reasons, gatedOutBy };
};

// Jobs use postedAt (or firstSeenAt), companies use checkedAt. ISO dates sort correctly as text.
const entryDate = (entry: Entry): string =>
  entry.kind === "job" ? (entry.postedAt ?? entry.firstSeenAt) : entry.checkedAt;

/** Scores every entry and sorts best first. A tie goes to the newest. */
export const rankEntries = (entries: Entry[], criteria: Criterion[]): ScoredEntry[] =>
  entries
    .map((entry) => scoreEntry(entry, criteria))
    .sort(
      (scoredA, scoredB) =>
        scoredB.score - scoredA.score || entryDate(scoredB.entry).localeCompare(entryDate(scoredA.entry)),
    );
