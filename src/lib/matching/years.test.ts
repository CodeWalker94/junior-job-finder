import { expect, test } from "vitest";
import { parseYears, type YearsRange } from "./years";

type YearsCase = {
  name: string;
  text: string;
  expected: YearsRange;
};

const yearsCases: YearsCase[] = [
  { name: "range", text: "2-4 years of experience", expected: { yearsMin: 2, yearsMax: 4 } },
  { name: "range with 'to'", text: "2 to 4 yrs of React", expected: { yearsMin: 2, yearsMax: 4 } },
  { name: "plus sign, no top", text: "3+ years with React", expected: { yearsMin: 3 } },
  { name: "number spelled out", text: "a minimum of five years", expected: { yearsMin: 5 } },
  { name: "capitals in a title", text: "Senior Engineer 8+ Years Exp", expected: { yearsMin: 8 } },
  { name: "single year", text: "1 year of experience", expected: { yearsMin: 1 } },
  { name: "no years stated", text: "Build landing pages in React.", expected: {} },
  { name: "empty text", text: "", expected: {} },
  {
    name: "company age is skipped",
    text: "We have been in business for 5 years. You need 2 years of CSS.",
    expected: { yearsMin: 2 },
  },
  {
    name: "company word in an earlier sentence does not skip",
    text: "Founded in 2010. 3+ years required.",
    expected: { yearsMin: 3 },
  },
  {
    name: "smallest asked wins, biggest range end kept",
    text: "2-4 years of React and 1 year of TypeScript",
    expected: { yearsMin: 1, yearsMax: 4 },
  },
];

test.each(yearsCases)("$name", ({ text, expected }) => {
  expect(parseYears(text)).toEqual(expected);
});
