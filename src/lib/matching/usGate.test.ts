import { expect, test } from "vitest";
import type { Job, Result } from "@/types/types";
import { fixtureJob } from "../../../data/fixtures/entries";
import { usGate } from "./usGate";

type PostingFields = Partial<Pick<Job, "title" | "locationText" | "description">>;

type GateCase = {
  name: string;
  posting: PostingFields;
  expected: Result;
};

// A real job shape with the three fields the gate reads cleared, so each case sets only what it tests.
const makeJob = (posting: PostingFields): Job => ({
  ...fixtureJob,
  title: "",
  locationText: "",
  description: "",
  ...posting,
});

const floridaCases: GateCase[] = [
  { name: "Remote (US)", posting: { locationText: "Remote (US)" }, expected: "pass" },
  { name: "Tampa, FL", posting: { locationText: "Tampa, FL" }, expected: "pass" },
  {
    name: "Remote, must reside in the US",
    posting: { locationText: "Remote", description: "You must be based in the United States." },
    expected: "pass",
  },
  { name: "Remote - CA, NY, WA (not FL)", posting: { locationText: "Remote - CA, NY, WA" }, expected: "fail" },
  { name: "Remote (FL, GA, TX)", posting: { locationText: "Remote (FL, GA, TX)" }, expected: "pass" },
  { name: "Remote (UT or ID residents)", posting: { locationText: "Remote (UT or ID residents only)" }, expected: "fail" },
  { name: "Remote - Pakistan", posting: { locationText: "Remote - Pakistan" }, expected: "fail" },
  { name: "Remote - Canada", posting: { locationText: "Remote - Canada" }, expected: "fail" },
  { name: "Canada, UK, USA", posting: { locationText: "Canada, UK, USA" }, expected: "pass" },
  { name: "Tbilisi, Georgia", posting: { locationText: "Tbilisi, Georgia" }, expected: "fail" },
  { name: "Cambridge, MA", posting: { locationText: "Cambridge, MA" }, expected: "pass" },
  { name: "Cambridge, UK", posting: { locationText: "Cambridge, UK" }, expected: "fail" },
  { name: "Remote in IN (ambiguous)", posting: { locationText: "Remote in IN" }, expected: "unknown" },
  { name: "worldwide, nothing else", posting: { locationText: "Worldwide" }, expected: "unknown" },
  { name: "empty", posting: { locationText: "" }, expected: "unknown" },
  {
    name: "title EMEA beats Anywhere",
    posting: { title: "Developer Advocate - EMEA", locationText: "Anywhere in the World" },
    expected: "fail",
  },
  {
    name: "title (Remote - US) beats Anywhere",
    posting: { title: "Web Developer (Remote - US)", locationText: "Anywhere" },
    expected: "pass",
  },
  {
    name: "description: no US candidates",
    posting: { locationText: "Remote", description: "Sorry, no US candidates." },
    expected: "fail",
  },
  {
    name: "perk sentence is not a location",
    posting: { description: "Work from anywhere with the setup that suits you." },
    expected: "unknown",
  },
  {
    name: "'work in teams' is no location",
    posting: { description: "We work in teams and value US-style feedback." },
    expected: "unknown",
  },
  { name: "Remote, CA (Remote is not a city)",
    posting: { locationText: "Remote, CA" },
    expected: "unknown"}
];

test.each(floridaCases)("home state FL: $name", ({ posting, expected }) => {
  expect(usGate(makeJob(posting), "FL").result).toBe(expected);
});

test("no home state: remote limited to named states is unknown, not fail", () => {
  expect(usGate(makeJob({ locationText: "Remote - TX, NY, WA" }))).toEqual({
    result: "unknown",
    evidence: "remote limited to TX, NY, WA",
  });
});

test("state-limited remote passes for a listed state and fails for another", () => {
  const stateLimitedJob = makeJob({ locationText: "Remote - must reside in TX, FL or GA" });

  expect(usGate(stateLimitedJob, "FL").result).toBe("pass");
  expect(usGate(stateLimitedJob, "CA")).toEqual({
    result: "fail",
    evidence: "remote limited to TX, FL, GA, not CA",
  });
});
