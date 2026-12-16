// US-only eligibility gate. Answers one question: "can a person living in HOME_STATE apply?"
// Idea source: jobtrawl (MIT), detect/us_only.py + region.py + country.py. Logic re-written, not copied.

const HOME_STATE = "FL";

const STATE_CODES = new Set(
  "AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC".split(" ")
);
// These codes are also real words or other countries (Canada, India, Germany). Trust them only in "City, ST" form.
const AMBIGUOUS_CODES = new Set(["CA", "IN", "DE", "OR", "ME"]);

const US_NAME = /(?<!\w)(united states(?: of america)?|usa|u\.s\.a?\.?)(?!\w)/i;
const US_SHORT = /\bUS\b/; // capitals only, so the word "us" in a sentence does not count

const OTHER_PLACES =
  /\b(canada|united kingdom|uk|europe|eu|emea|latam|latin america|apac|asia|india|pakistan|germany|france|spain|poland|portugal|brazil|mexico|australia|philippines|romania|bulgaria|ireland|netherlands|israel|ukraine|nigeria|sri lanka|colombia|argentina|japan|singapore|tbilisi)\b/i;

const WORLDWIDE = /\b(worldwide|anywhere|global(?:ly)?|any country|any time ?zone)\b/i;
const REMOTE = /\bremote\b/i;

// Phrases that say "this job is for people in the US".
const SAYS_US_ONLY = [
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
const SAYS_OTHER_ONLY = [
  new RegExp(`\\bmust (?:be )?(?:based|located|residing|reside|live) in (?:the )?${OTHER_PLACES.source}`, "i"),
  new RegExp(`${OTHER_PLACES.source}[\\s-]?only\\b`, "i"),
  new RegExp(`\\bremote\\s*[(\\-–:,]\\s*${OTHER_PLACES.source}`, "i"),
  new RegExp(`\\bonly (?:hiring|accepting) (?:\\w+ ){0,3}in (?:the )?${OTHER_PLACES.source}`, "i"),
  // a region tag at the end of a title: "Developer Advocate - EMEA", "Designer (UK)"
  new RegExp(`[-–—(\\[|]\\s*${OTHER_PLACES.source}\\s*[)\\]]?\\s*$`, "i"),
];
const EXCLUDES_US = /\b(no us candidates|not open to (?:us|u\.s\.) )/i;

const verdict = (result, evidence) => ({ verdict: result, evidence });

function findStates(text) {
  const found = new Set();
  for (const match of text.matchAll(/\b[A-Z]{2}\b/g)) {
    const code = match[0];
    if (!STATE_CODES.has(code)) continue;
    const afterCity = new RegExp(`(?<!(?:remote|Remote|REMOTE))\\b[A-Za-z]+, ${code}\\b`).test(text);
    if (AMBIGUOUS_CODES.has(code) && !afterCity) continue;
    found.add(code);
  }
  return found;
}

const saysUsWide = (text) => US_NAME.test(text) || US_SHORT.test(text);
const firstMatch = (patterns, text) => patterns.find((pattern) => pattern.test(text))?.exec(text)?.[0];

export function usGate({ title = "", location = "", description = "" }) {
  const excluded = EXCLUDES_US.exec(description)?.[0];
  if (excluded) return verdict("fail", `excludes US: "${excluded}"`);

  // 1. The location field is the most trusted evidence.
  const states = findStates(location);
  const isRemote = REMOTE.test(location) || REMOTE.test(title);
  if (states.has(HOME_STATE)) return verdict("pass", `${HOME_STATE} named in location: "${location}"`);
  if (saysUsWide(location)) return verdict("pass", `US named in location: "${location}"`);
  if (states.size > 0) {
    if (isRemote) return verdict("fail", `remote limited to ${[...states].join(", ")}, not ${HOME_STATE}`);
    return verdict("pass", `US place: "${location}"`);
  }
  if (OTHER_PLACES.test(location)) return verdict("fail", `non-US location: "${location}"`);

  // 2. Location said nothing useful. The title beats the description (it is short and deliberate).
  const titleSaysUs = firstMatch(SAYS_US_ONLY, title);
  if (titleSaysUs) return verdict("pass", `title: "${titleSaysUs}"`);
  const titleSaysOther = firstMatch(SAYS_OTHER_ONLY, title);
  if (titleSaysOther) return verdict("fail", `title: "${titleSaysOther}"`);

  // 3. Then the description.
  const descriptionSaysUs = firstMatch(SAYS_US_ONLY, description);
  if (descriptionSaysUs) return verdict("pass", `description: "${descriptionSaysUs}"`);
  const descriptionSaysOther = firstMatch(SAYS_OTHER_ONLY, description);
  if (descriptionSaysOther) return verdict("fail", `description: "${descriptionSaysOther}"`);

  // 4. Nothing decisive.
  if (WORLDWIDE.test(`${location} ${title}`)) return verdict("unknown", "worldwide or anywhere");
  return verdict("unknown", "no location evidence");
}
