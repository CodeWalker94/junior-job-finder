import assert from "node:assert/strict";
import { usGate } from "./us-gate.mjs";

const cases = [
  ["Remote (US)",                    { location: "Remote (US)" },                                  "pass"],
  ["Tampa, FL",                      { location: "Tampa, FL" },                                    "pass"],
  ["Remote, must reside in the US",  { location: "Remote", description: "You must be based in the United States." }, "pass"],
  ["Remote - CA, NY, WA (not FL)",   { location: "Remote - CA, NY, WA" },                          "fail"],
  ["Remote (FL, GA, TX)",            { location: "Remote (FL, GA, TX)" },                          "pass"],
  ["Remote (UT or ID residents)",    { location: "Remote (UT or ID residents only)" },             "fail"],
  ["Remote - Pakistan",              { location: "Remote - Pakistan" },                            "fail"],
  ["Remote - Canada",                { location: "Remote - Canada" },                              "fail"],
  ["Canada, UK, USA",                { location: "Canada, UK, USA" },                              "pass"],
  ["Tbilisi, Georgia",               { location: "Tbilisi, Georgia" },                             "fail"],
  ["Cambridge, MA",                  { location: "Cambridge, MA" },                                "pass"],
  ["Cambridge, UK",                  { location: "Cambridge, UK" },                                "fail"],
  ["Remote in IN (ambiguous)",       { location: "Remote in IN" },                                 "unknown"],
  ["worldwide, nothing else",        { location: "Worldwide" },                                    "unknown"],
  ["empty",                          { location: "" },                                             "unknown"],
  ["title EMEA beats Anywhere",      { title: "Developer Advocate - EMEA", location: "Anywhere in the World" }, "fail"],
  ["title (Remote - US) beats Anywhere", { title: "Web Developer (Remote - US)", location: "Anywhere" }, "pass"],
  ["description: no US candidates",  { location: "Remote", description: "Sorry, no US candidates." }, "fail"],
  ["perk sentence is not a location",{ location: "", description: "Work from anywhere with the setup that suits you." }, "unknown"],
  ["'work in teams' is no location", { location: "", description: "We work in teams and value US-style feedback." }, "unknown"],
];

let failed = 0;
for (const [name, posting, expected] of cases) {
  const { verdict, evidence } = usGate(posting);
  const ok = verdict === expected;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(38)} -> ${verdict.padEnd(7)} | ${evidence}`);
}
console.log(failed ? `\n${failed} FAILED` : `\nall ${cases.length} passed`);
process.exit(failed ? 1 : 0);
