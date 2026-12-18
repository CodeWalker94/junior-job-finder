import type { Detected } from "@/types/types";

export type YearsRange = Pick<Detected, "yearsMin" | "yearsMax">;

// Number words postings spell out: "minimum of five years".
const numberWords: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
};

// A 1 or 2 digit number, or any word from numberWords.
const numberPattern = `\\d{1,2}|${Object.keys(numberWords).join("|")}`;

// "3 years", "3+ years", "2-4 years", "2 to 4 yrs", "five years". Group 1 = first number, group 2 = range end.
const yearsPattern = new RegExp(
  `\\b(${numberPattern})\\s*(?:(?:-|–|to)\\s*(${numberPattern}))?\\s*\\+?\\s*(?:years?|yrs?)\\b`,
  "gi",
);

// Phrases that mean the years are the company's age: "in business for 10 years".
const companyAgePattern = /\b(founded|in business|been around|company has|we've been|we have been)\b/i;

// Only looks inside the sentence the match sits in.
const isAboutCompanyAge = (text: string, matchIndex: number): boolean => {
  const sentenceBefore = text.slice(0, matchIndex).split(".").at(-1) ?? "";
  return companyAgePattern.test(sentenceBefore);
};

// "five" → 5 through numberWords, "3" → 3 through Number().
const toNumber = (numberText: string): number => {
  const convertNumber = numberWords[numberText.toLowerCase()] ?? Number(numberText);
  return convertNumber;
};

/**
 * Reads how many years of experience a posting asks for.
 * yearsMin is the smallest number asked anywhere. yearsMax is the top of a range ("2-4"), if there is one.
 * No years found returns {}.
 */
export const parseYears = (text: string): YearsRange => {
  const yearsAsked: number[] = [];
  const rangeEnds: number[] = [];

  // Every "N years" match in the text, minus the ones about the company's age.
  for (const yearMatch of text.matchAll(yearsPattern)) {
    if (isAboutCompanyAge(text, yearMatch.index)) continue;

    const firstNumber = toNumber(yearMatch[1]);
    yearsAsked.push(firstNumber);

    // Group 2 only exists for ranges like "2-4 years". "3+ years" has none.
    if (yearMatch[2]) {
      const rangeEnd = toNumber(yearMatch[2]);
      rangeEnds.push(rangeEnd);
    }
  }

  // Checked first: Math.min() of an empty list is Infinity.
  if (!yearsAsked.length) return {};

  return {
    yearsMin: Math.min(...yearsAsked),
    yearsMax: rangeEnds.length > 0 ? Math.max(...rangeEnds) : undefined,
  };
};

// "2-4 years", "5+ years" or "Not stated". === undefined, not !yearsMin: 0 is a real answer.
export const formatYears = ({ yearsMin, yearsMax }: YearsRange): string => {
  if (yearsMin === undefined) return "Not stated";
  if (yearsMax === undefined) return `${yearsMin}+ years`;
  return `${yearsMin}-${yearsMax} years`;
};
