# Search logic: the product

```
PURPOSE    How the matching engine works: gates and suggestions, the US-eligibility rule, weights, sources, data model, first tests
READ WHEN  Changing or testing the engine, a source or a weight
SIZE       271 lines, 16 KB. Sections are numbered, open one at a time
UPDATED    2026-12-15
SECTIONS   1 Gate or suggestion · 2 US-only definition · 3 Signals and weights · 4 Reading the real level · 5 The pipeline
           6 Sources · 7 The company lane · 8 Data model · 9 Tests to write first · 10 Ideas from open-source repos
```

This is the part that makes the project Davon's. Read it all before building. Sections are numbered
so a later chat can open just one.

## 1. The model: every criterion is a gate or a suggestion

Davon's rule, in his words: a search with 30 criteria should rank the posting matching 30 first, the
one matching 28 next, and keep going down. Nothing is thrown away because it missed one thing.
A criterion becomes a **gate** (must pass, or the posting is removed) only when the user toggles it
or when it is a true blocker, and the user can flip any of them.

```ts
type Mode = "suggestion" | "gate";
type Result = "pass" | "fail" | "unknown";

interface Criterion {
  name: string;
  mode: Mode;                       // the toggle on the page
  weight: number;                   // used in suggestion mode
  test: (job: Job) => { result: Result; evidence: string };
}
```

- **Suggestion:** pass adds its weight. Fail and unknown add nothing. Penalties are negative weights.
- **Gate:** only pass survives. What happens to unknown is a per-gate setting. Default for location: keep, tagged "location unclear".
- **Evidence:** every result returns the words that caused it. The "why" list on a card is these strings.
- **Store facts, score on read.** Save detected country, remote type, years and pay on the job row. Scoring runs when the page loads, so flipping a toggle re-ranks instantly with no refetch.
- **Show the rejects.** A "show gated-out" switch lists removed postings with their reason. The tool never silently hides.

**The profile.** Skills, niches and exclusions are not hardcoded. They are a user-editable list, and
each entry is a criterion with its own gate/suggestion toggle, because not all juniors are the same.

```ts
interface ProfileItem {
  kind: "skill" | "experience" | "niche" | "exclusion";   // experience: see docs/METHOD.md section 3
  term?: string;           // "react", "dental", "wordpress". Optional only for a company-only exclusion
  company?: string;        // exclusion only: with term, both must match; alone, it hides the whole company
  source?: string;         // experience: the user's own sentence, or the resume line, the term came from
  mode: Mode;              // suggestion adds weight, gate must match. Exclusion: gate = Hide, suggestion = Lower
  weight: number;
}
interface Location {
  usOnly: boolean;                        // default true
  place?: { label: string; state: string; lat: number; lng: number; radiusMiles: number };
  workTypes: ("remote" | "hybrid" | "onsite")[];
}
interface Profile { location: Location; items: ProfileItem[]; }   // no place = no home state
```

Davon's profile ships as the default (React, JavaScript, HTML, CSS, Tailwind, Next, Shopify; WordPress low
weight). Niche terms match the company description and the posting text. Everything in section 3 that is
a skill reads from the profile, so changing the profile changes the ranking with no code change.

**Location is optional criteria, not a required home.** "Anywhere in the US" (default) or "Near a place" (a ZIP,
city or county plus a radius), plus work type Remote, Hybrid, On-site. The person sees Prefer and Require for
suggestion and gate, and Lower and Hide for exclusions. Drawings and rules: `docs/WIREFRAME.md`.

**Hiding is a rule, never a delete.** An exclusion with `company`, `term` or both hides or lowers matching
entries. Scoring runs on read, so the rule also covers postings collected later. Match on company plus
normalised title, not the source's id, because reposts get new ids.

**Resume.** Resume lines become `experience` items through a review step (accept, edit, delete). They are read in
the browser and never uploaded.

## 2. US-only: the definition

One question: **can a person living in Florida apply?** (Not "is this job US-only", which is the question
the open-source repos answer.) A working version with 20 tests is in `reference/us-gate/`. In the port,
`usGate(job, homeState?)` takes the home state as an optional argument, because a person may give no place. With
no state, remote limited to named states ("Remote - CA, NY, WA") returns **unknown**, tagged with those states,
instead of fail. The reference file hardcodes `HOME_STATE = "FL"`.

**Pass evidence (any one):**
- Country words: United States, USA, U.S., capital-letters US, "Remote (US)", "US based", "US only".
- A US state by full name, or by code in a place pattern ("Tampa, FL", "Remote - TX").
- Phrases: "must reside in the United States", "authorized to work in the U.S.", "only hiring in the US".
- A structured field saying USA (RemoteOK, Remotive, Jobicy and ATS location fields).

**Fail evidence:**
- A non-US country or region as the location (Canada, UK, EMEA, LATAM, APAC, Pakistan and so on).
- A region tag at the end of a title ("Developer Advocate - EMEA").
- "No US candidates".
- **Remote limited to states that do not include FL** ("Remote - CA, NY, WA"). This is new, no open-source repo has it.

**Unknown:** no location, or only "worldwide", "anywhere", "global", "Americas", bare "Remote".

**Order of trust (stop at the first decisive answer):** location field, then title, then description.
The title beats the description because it is short and deliberate. A "global team" sentence in a
description is boilerplate and never decides anything.

**Traps, all covered by the tests:**
| Case | Rule |
|---|---|
| CA, IN, DE, OR, ME as bare codes | Count as states only in "City, ST" form. They also mean Canada, India, Germany and common words |
| Georgia | A state only with a US city or `GA`. "Tbilisi, Georgia" fails |
| Same city in two countries (Cambridge, Birmingham, Paris) | Needs a state or country beside it |
| "US or Canada" | Pass, because the US is named |
| Hybrid or on-site in a US city | Passes US, but fails a separate "remote" criterion |
| A perk line ("work from anywhere with the setup that suits you") | Never a location |
| Territories (PR, GU, VI, AS, MP) | Off by default, in a config list |
| Company HQ in the US, role abroad | Fail. The worker's location counts |

Known limits: first match wins in a long description, so a list of offices can mislead it. The city
list is tiny (jobtrawl keeps a long map). Both are the next tuning jobs.

## 3. Suggestion signals and weights (prototype values, Davon tunes them)

From `reference/prototype/finder.py`. Max positive is about 38. Weights are opinions: tune against the
hand-labelled test set (section 9), not by feel.

| Group | Signal | Weight |
|---|---|---|
| Skills | HTML, CSS, JavaScript, React, WordPress (low for Davon since he does not do WP), Shopify/Liquid | 2 each |
| Skills | Tailwind, Next/Astro, Webflow, CMS, REST/API, Git, Figma, responsive, SEO, landing pages | 1 each |
| Duties | maintain, update, fix, troubleshoot | 2 |
| Duties | match designs, recreate, translate design | 2 |
| Duties | learn, mentor, training | 1 |
| Soft invites | portfolio asked | 2 |
| Soft invites | encouraged, "don't meet every requirement", all backgrounds, bootcamp, self-taught | 2 |
| Level | junior, entry-level, associate, intern **in the title** | 4 |
| Level | no years stated, or the smallest stated is 2 or less | 3 |
| Level | no degree mentioned | 1 |
| Pay | posted range at or under $90k | 3 (to be tuned from collected data) |
| Fresh | posted within 30 days | 2 |
| Title | web or developer word in the title | 3 |
| Penalty | senior, lead, staff, principal, architect, manager in the title | -4 |
| Penalty | years stated 4 or more | -4 |
| Penalty | "expert", "end to end", "without direction", "deep understanding" | -2 |
| Penalty | pay posted at $130k or more | -3 |
| Penalty | stale (older than 90 days) | -4 |

**Fixes found in the first run (these are the first tickets):**
1. The title bonus matched any "engineer", so data and systems engineers ranked high. Count web words only.
2. US-eligible should be a heavy suggestion or a gate, not a text-mention bonus.
3. Pay needs a duties check beside it. A $57k to $67k WordPress role with "4 years, plugins, OOP,
   works without direction" was mid-level in disguise. Pay alone misled the first pass.
4. Junk salary parses ("30-30") and mojibake in some text.
5. HN posts have no title: use the header before the first `|` as company and the rest as the title.
6. Weight the title more than the body for skills, as `jobnavigator` does.

## 4. Reading the real level (Davon's theory, with the evidence)

Davon: postings often say mid or senior while the duties and pay are junior, and mid-level people
may not apply to them. Treat years, degrees and "preferred" as soft. What to read instead:

| Junior-leaning duties | Mid-or-higher duties |
|---|---|
| update, maintain, fix, match designs, recreate, support, learn, known path set out | own, architect, design systems, lead, mentor, drive, without direction, ambiguity |

Senior-written sources describe juniors as working a known path and extending existing features, and
mid-levels as owning a feature end to end. Caveat: laid-off seniors do apply down, so pay is a signal
and not proof. Soft phrases ("encouraged to apply") often turn out to be generic diversity text, so
weight them low.

Real hard blockers: US work authorization, location, clearance or licence, and a missing **core** stack.

## 5. The pipeline, in order

1. Collect from each source into one `Job` shape. Dedupe on company plus title.
2. Cheap checks on list data first (title relevance, age). Fetch full text only for survivors.
3. Detect and store facts: country evidence, remote type, years, pay, posted date, closed state.
4. On read: run every criterion, build score and evidence, apply gates and hide rules, then sort. Best match is
   the default (newest within a tie). Newest uses `postedAt`, falling back to `firstSeenAt`. Nearest uses distance
   from the person's place and is off until one is set. Entries with no distance (remote, or no parseable city) go last.
5. Show gated-out jobs behind a switch, with reasons.

Closed or reposted: a posting missing from a company ATS board that answered is closed. Open 45 or more days is a "long open" flag.

## 6. Sources

Build order: one company board first (Greenhouse or Ashby, full descriptions, best data), then the
no-key feeds (RemoteOK, WWR, Remotive, Jobicy), then HN, then Adzuna (needs a key). Dedupe on
company plus title across all of them, and record each source's last result for the health strip.
More sources widen the pool, but the ranking is what makes the pool useful.

| Source | Status in testing | Notes |
|---|---|---|
| Greenhouse job detail, `boards-api.greenhouse.io/v1/boards/{co}/jobs/{id}` | Worked | Board listing is the same path without the id |
| Ashby `api.ashbyhq.com/posting-api/job-board/{board}` | Worked | Returns the whole board with descriptions |
| Workable `apply.workable.com/api/v2/accounts/{acc}/jobs/{shortcode}` | Single job worked | Gives published date, country, remote flag. List endpoint untested |
| Lever `api.lever.co/v0/postings/{co}` | Not tested here | |
| RemoteOK `remoteok.com/api` | Worked, about 100 | First item is a notice. Read the feed terms and link back |
| Jobicy `jobicy.com/api/v2/remote-jobs?geo=usa&industry=dev` | Worked, about 100 | |
| We Work Remotely RSS by category | Worked | Category feeds, region field |
| Remotive API | Worked but tiny (11 unique across 8 searches) | Free feed is small. Its terms (from the 2026-10-21 plan): credit and link back, 24h delay, about 4 fetches a day. The research run made 8 in one go, which is over. Fetch once per run and cache |
| Adzuna | Not tested | Free API key, US and local search. Check the quota at developer.adzuna.com |
| HN "Who is hiring" via the HN API | Worked | Parse the header line, 230 posts a month |

Search engines are poor for this: long boolean queries returned nothing, and aggregator pages are
stale or offshore. Use structured feeds and company boards, not search results. Each feed has its
own terms: check them before building, link back to the original posting on every card.
Never use LinkedIn, Indeed, Facebook, Instagram or Reddit scraping. `JobSpy` scrapes them, so skip it.

## 7. The company lane (the unusual part)

Many small agencies never post on boards. Their careers or "work with us" page or a mailto is the
only door. Davon's idea: find companies that serve niches (trades, dental, auto, ecommerce, B2B SaaS)
and check their own sites.

1. Seed list: about 40 agencies by hand, a CSV, 3 or 4 niches. Roundup articles name dozens
   (iMarket Solutions, Rival Digital, Triton, Hook Agency, KickCharge Creative and others, from a first search).
2. Checker: for each URL fetch home, contact and about, and flag links or text matching careers, jobs,
   "work with us", "join our team", apply, or a `mailto:`. Respect `robots.txt`, rate limit, named user agent.
3. Davon reviews the flags. Semi-manual on purpose.
4. Favourites: a watchlist re-checked each run, flagged when something changes.
5. Outreach is one email at a time, written by Davon, no sequences, no link in the first message
   (his outreach rules). The tool surfaces, he writes. An outcome log (company, date, reply or not)
   feeds the write-up.

Untested: whether those agencies reply. The first search proved discovery only. Checked companies appear as
`kind: company` entries in the same ranked list as jobs, with the quoted evidence in the detail pane
(`docs/WIREFRAME.md`).

## 8. Data model (starting point)

`Job`: id, source, externalId, title, company, location (raw), url, postedAt, firstSeenAt, lastSeenAt,
closedAt, salaryMin, salaryMax, description, detected (country evidence, remoteType, yearsMin,
yearsMax). Scores are computed, never stored.

`SavedEntry` (in `localStorage`, with a schema `version`): entryId, kind, status (saved, applied, emailed, heard back), savedAt, and a snapshot of
title, company, url and location (for a company: site, contact page, email and the quoted evidence), so the entry
still reads after the posting closes. Hiding is a rule in the profile, not a status.

`Company`: id, name, siteUrl, contactUrl, email, evidence (page, url, quote, keyword), checkedAt.
`Entry = Job | Company`, discriminated on `kind`.

## 9. Tests to write first (Davon writes these)

| Text | Expected |
|---|---|
| Remote (US) | pass |
| Tampa, FL | pass |
| Remote, must be based in the United States (description) | pass |
| Remote - CA, NY, WA (home state FL) | fail |
| Remote - CA, NY, WA (no home state given) | unknown, tagged "Limited to CA, NY, WA" |
| Remote (FL, GA, TX) | pass |
| Remote (UT or ID residents only) | fail |
| Remote - Pakistan | fail |
| Remote - Canada | fail |
| Canada, UK, USA | pass |
| Tbilisi, Georgia | fail |
| Cambridge, MA | pass |
| Cambridge, UK | fail |
| Remote in IN | unknown |
| Worldwide | unknown |
| (empty) | unknown |
| title "Developer Advocate - EMEA", location "Anywhere" | fail |
| title "Web Developer (Remote - US)", location "Anywhere" | pass |
| description "no US candidates" | fail |

Then years parser tests: "2-4 years", "3+ years", "minimum of five years", "8+ Years Exp" in a title,
"1 year of experience", no years, and a posting where "5 years" is about the company's age.

Then location tests: a ZIP resolves to city, county and state; "Springfield" returns several states; an unknown
ZIP returns not found; the distance between two known points is within a mile of a reference value; a job with
no parseable city has no distance and sorts last under Nearest.

Then a hand-labelled set of about 40 real postings (saved in `data/fixtures/`) that Davon ranks himself,
and a test that checks the scorer's order against his. State the agreement in the README.

## 10. What to learn from the open-source repos (ideas only)

| Repo | Idea taken | Licence note |
|---|---|---|
| jobtrawl | Detect and store facts, filter later. Location then title then description. Ambiguous state codes guarded. Closed vs gone vs reposted. Source health page | MIT, code readable, credit the idea |
| remote-jobs-eligibility-aggregator | A verdict plus the quoted proof. Title can override the board's location. Changelog is an edge-case list | README states no licence: ideas only, do not copy |
| jobnavigator | Rejected jobs are kept with a reason | Check the licence before reading code |

What none of them do, and this project does: judge junior fit from duties and pay, handle one home
state, find agencies without postings, and let the user toggle gate vs suggestion.
