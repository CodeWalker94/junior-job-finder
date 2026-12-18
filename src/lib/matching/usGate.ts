import type { GateResult, Job, Result } from "@/types/types";

// Every US state code, plus DC.
const stateCodes = new Set(
  "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split(" "),
);

// Also real words or other countries (Canada, India, Germany). Trusted only in "City, ST" form.
const ambiguousStateCodes = new Set(["CA", "IN", "DE", "OR", "ME"]);

const twoCapitalLetters = /\b[A-Z]{2}\b/g;
const usNamePattern = /(?<!\w)(united states(?: of america)?|usa|u\.s\.a?\.?)(?!\w)/i;
// Capitals only, so the word "us" in a sentence does not count.
const usShortPattern = /\bUS\b/;
const otherPlacesPattern =
  /\b(canada|united kingdom|uk|europe|eu|emea|latam|latin america|apac|asia|india|pakistan|germany|france|spain|poland|portugal|brazil|mexico|australia|philippines|romania|bulgaria|ireland|netherlands|israel|ukraine|nigeria|sri lanka|colombia|argentina|japan|singapore|tbilisi)\b/i;
const worldwidePattern = /\b(worldwide|anywhere|global(?:ly)?|any country|any time ?zone)\b/i;
const remotePattern = /\bremote\b/i;
const excludesUsPattern = /\b(no us candidates|not open to (?:us|u\.s\.) )/i;

// Phrases that say "this job is for people in the US".
const usOnlyPhrases = [
  /\bus[\s-]?only\b/i,
  /\busa[\s-]?only\b/i,
  /\bunited states[\s-]?only\b/i,
  /\bus[\s-]?based\b/i,
  /\bmust (?:be )?(?:based|located|residing|reside|live) in the (?:us|usa|united states|u\.s\.)/i,
  /\bauthori[sz](?:ed|ation) to work in the (?:us|usa|u\.s\.|united states)/i,
  /\bonly (?:hiring|accepting) (?:\w+ ){0,3}in the (?:us|usa|united states)/i,
  /\bremote\s*[(\-–:,]\s*(?:us|usa|u\.s\.|united states)\b/i,
];

// Phrases that say "this job is for people somewhere else".
const otherPlaces = otherPlacesPattern.source;
const otherOnlyPhrases = [
  new RegExp(`\\bmust (?:be )?(?:based|located|residing|reside|live) in (?:the )?${otherPlaces}`, "i"),
  new RegExp(`${otherPlaces}[\\s-]?only\\b`, "i"),
  new RegExp(`\\bremote\\s*[(\\-–:,]\\s*${otherPlaces}`, "i"),
  new RegExp(`\\bonly (?:hiring|accepting) (?:\\w+ ){0,3}in (?:the )?${otherPlaces}`, "i"),
  // A region tag at the end of a title: "Developer Advocate - EMEA", "Designer (UK)".
  new RegExp(`[-–—(\\[|]\\s*${otherPlaces}\\s*[)\\]]?\\s*$`, "i"),
];

const makeGateResult = (result: Result, evidence: string): GateResult => ({ result, evidence });

const findStates = (text: string): Set<string> => {
  const foundStates = new Set<string>();

  for (const stateMatch of text.matchAll(twoCapitalLetters)) {
    const stateCode = stateMatch[0];
    if (!stateCodes.has(stateCode)) continue;

    // Look ahead, not behind: the word itself must not be "remote" ("Remote, CA" is not a city).
    const isAfterCity = new RegExp(`\\b(?!(?:remote|Remote|REMOTE)\\b)[A-Za-z]+, ${stateCode}\\b`).test(text);
    if (ambiguousStateCodes.has(stateCode) && !isAfterCity) continue;

    foundStates.add(stateCode);
  }

  return foundStates;
};

const saysUsWide = (text: string): boolean => usNamePattern.test(text) || usShortPattern.test(text);

const findFirstPhrase = (phrases: RegExp[], text: string): string | undefined => {
  const matchingPhrase = phrases.find((phrase) => phrase.test(text));
  return matchingPhrase?.exec(text)?.[0];
};

/**
 * Answers one question: can a person living in `homeState` apply?
 * Trusts the location field first, then the title, then the description.
 * With no home state, remote limited to named states is "unknown" instead of "fail".
 */
export const usGate = (job: Job, homeState?: string): GateResult => {
  const { title, locationText, description = "" } = job;

  const excludedPhrase = excludesUsPattern.exec(description)?.[0];
  if (excludedPhrase) return makeGateResult("fail", `excludes US: "${excludedPhrase}"`);

  // 1. The location field is the most trusted evidence.
  const statesInLocation = findStates(locationText);
  const isRemote = remotePattern.test(locationText) || remotePattern.test(title);

  if (homeState && statesInLocation.has(homeState)) {
    return makeGateResult("pass", `${homeState} named in location: "${locationText}"`);
  }
  if (saysUsWide(locationText)) return makeGateResult("pass", `US named in location: "${locationText}"`);

  if (statesInLocation.size > 0) {
    const stateList = [...statesInLocation].join(", ");
    if (!isRemote) return makeGateResult("pass", `US place: "${locationText}"`);
    if (!homeState) return makeGateResult("unknown", `remote limited to ${stateList}`);
    return makeGateResult("fail", `remote limited to ${stateList}, not ${homeState}`);
  }

  if (otherPlacesPattern.test(locationText)) return makeGateResult("fail", `non-US location: "${locationText}"`);

  // 2. Location said nothing useful. The title beats the description: it is short and deliberate.
  const titleSaysUs = findFirstPhrase(usOnlyPhrases, title);
  if (titleSaysUs) return makeGateResult("pass", `title: "${titleSaysUs}"`);

  const titleSaysOther = findFirstPhrase(otherOnlyPhrases, title);
  if (titleSaysOther) return makeGateResult("fail", `title: "${titleSaysOther}"`);

  // 3. Then the description.
  const descriptionSaysUs = findFirstPhrase(usOnlyPhrases, description);
  if (descriptionSaysUs) return makeGateResult("pass", `description: "${descriptionSaysUs}"`);

  const descriptionSaysOther = findFirstPhrase(otherOnlyPhrases, description);
  if (descriptionSaysOther) return makeGateResult("fail", `description: "${descriptionSaysOther}"`);

  // 4. Nothing decisive.
  if (worldwidePattern.test(`${locationText} ${title}`)) return makeGateResult("unknown", "worldwide or anywhere");
  return makeGateResult("unknown", "no location evidence");
};
