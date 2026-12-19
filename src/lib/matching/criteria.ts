import { keywordTerms } from "@/lib/config/keywordTerms";
import { jobScoreWeights, yearsLimits } from "@/lib/config/jobScoreWeights";
import { highlightKeywords } from "@/lib/highlightKeywords";
import { usGate } from "@/lib/matching/usGate";
import { formatYears, parseYears } from "@/lib/matching/years";
import type { Criterion, Entry, GateResult } from "@/types/types";

// A level number counts only right after a role word: "Developer I", "Engineer 1", never "Tier 1".
const juniorTitlePattern =
  /\b(junior|jr|entry[- ]level|associate|intern(?:ship)?|new[- ]?grad|graduate|early[- ]career|apprentice(?:ship)?|trainee|(?:developer|engineer),? (?:I|1))\b/i;
// No bare "engineer": backend and data jobs use it too.
const webTitlePattern =
  /\b(web|website|webmaster|front[- ]?end|developer|ui|shopify|wordpress|webflow|wix|squarespace|cms|design systems|product engineer)\b/i;
const seniorTitlePattern = /\b(senior|sr|lead|staff|principal|architect|manager|head|director|vp|iii|iv)\b/i;

// Companies have no title, years or location yet, so job checks give them nothing.
const notAJob: GateResult = { result: "unknown", evidence: "only checked on jobs" };

// Pass quotes the words found, so the "why" list can show them.
const checkTitle = (entry: Entry, titlePattern: RegExp): GateResult => {
  if (entry.kind !== "job") return notAJob;

  const titleMatch = entry.title.match(titlePattern);
  if (!titleMatch) return { result: "fail", evidence: `not in "${entry.title}"` };

  return { result: "pass", evidence: `"${titleMatch[0]}" in the title` };
};

// Reuses the highlighter, so a skill scores exactly where it is highlighted.
const checkSkill = (entry: Entry, term: string): GateResult => {
  if (entry.kind !== "job") return notAJob;

  const postingText = `${entry.title} ${entry.description ?? ""}`;
  const foundPiece = highlightKeywords(postingText, [term]).find((piece) => piece.isKeyword);
  if (!foundPiece) return { result: "fail", evidence: `${term} not mentioned` };

  return { result: "pass", evidence: `mentions ${foundPiece.text}` };
};

const checkFewYears = (entry: Entry): GateResult => {
  if (entry.kind !== "job") return notAJob;

  const years = parseYears(entry.description ?? "");
  if (years.yearsMin === undefined) return { result: "pass", evidence: "no years stated" };
  if (years.yearsMin <= yearsLimits.fewMax) return { result: "pass", evidence: `asks ${formatYears(years)}` };

  return { result: "fail", evidence: `asks ${formatYears(years)}` };
};

const checkManyYears = (entry: Entry): GateResult => {
  if (entry.kind !== "job") return notAJob;

  const years = parseYears(entry.description ?? "");
  if (years.yearsMin !== undefined && years.yearsMin >= yearsLimits.manyMin) {
    return { result: "pass", evidence: `asks ${formatYears(years)}` };
  }

  return { result: "fail", evidence: `asks under ${yearsLimits.manyMin} years` };
};

/**
 * Every check a posting is scored on. Gates must pass or the entry is removed, suggestions add their weight.
 * homeState goes into the US gate, so the list is built per person.
 */
export const buildCriteria = (homeState?: string): Criterion[] => [
  {
    name: "US eligible",
    mode: "gate",
    weight: 0,
    test: (entry) => (entry.kind === "job" ? usGate(entry, homeState) : notAJob),
  },
  { name: "Junior title", mode: "suggestion", weight: jobScoreWeights.juniorTitle, test: (entry) => checkTitle(entry, juniorTitlePattern) },
  { name: "Web title", mode: "suggestion", weight: jobScoreWeights.webTitle, test: (entry) => checkTitle(entry, webTitlePattern) },
  { name: "Senior title", mode: "suggestion", weight: jobScoreWeights.seniorTitle, test: (entry) => checkTitle(entry, seniorTitlePattern) },
  { name: "Few years", mode: "suggestion", weight: jobScoreWeights.fewYears, test: checkFewYears },
  { name: "Many years", mode: "suggestion", weight: jobScoreWeights.manyYears, test: checkManyYears },
  ...keywordTerms.map(
    (term): Criterion => ({
      name: term,
      mode: "suggestion",
      weight: jobScoreWeights.skill,
      test: (entry) => checkSkill(entry, term),
    }),
  ),
];
