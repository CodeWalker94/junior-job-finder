import { expect, test } from "vitest";
import type { Result } from "@/types/types";
import { fixtureJob } from "../../../data/fixtures/entries";
import { buildCriteria } from "./criteria";

type TitleCase = {
  ruleName: string;
  title: string;
  expected: Result;
};

const criteria = buildCriteria("FL");

// Finds a rule by name and runs its stored test on a job with this title.
const runTitleRule = (ruleName: string, title: string): Result | undefined =>
  criteria.find((criterion) => criterion.name === ruleName)?.test({ ...fixtureJob, title }).result;

// Titles taken from real postings (2026-12-18 test on 1,701 jobs).
const titleCases: TitleCase[] = [
  { ruleName: "Junior title", title: "Software Engineer, New Grad (Dec 2026)", expected: "pass" },
  { ruleName: "Junior title", title: "Early Career Frontend Engineer", expected: "pass" },
  { ruleName: "Junior title", title: "Web Production Apprentice", expected: "pass" },
  { ruleName: "Junior title", title: "Software Engineering Internship", expected: "pass" },
  { ruleName: "Junior title", title: "Web Developer I", expected: "pass" },
  { ruleName: "Junior title", title: "React Developer 1", expected: "pass" },
  // A level number only counts right after a role word. II is not entry level.
  { ruleName: "Junior title", title: "Engineer II", expected: "fail" },
  { ruleName: "Junior title", title: "Tier 1 Support Specialist", expected: "fail" },
  { ruleName: "Web title", title: "Webmaster", expected: "pass" },
  { ruleName: "Web title", title: "Webflow Specialist", expected: "pass" },
  { ruleName: "Web title", title: "UI Engineer", expected: "pass" },
  { ruleName: "Web title", title: "Design Systems Engineer", expected: "pass" },
  // "Engineer" alone stays out: backend and data jobs use it too.
  { ruleName: "Web title", title: "Data Engineer", expected: "fail" },
  { ruleName: "Senior title", title: "Head of Web", expected: "pass" },
  { ruleName: "Senior title", title: "Director of Engineering", expected: "pass" },
  { ruleName: "Senior title", title: "Software Engineer III", expected: "pass" },
];

test.each(titleCases)("$ruleName: $title", ({ ruleName, title, expected }) => {
  expect(runTitleRule(ruleName, title)).toBe(expected);
});
