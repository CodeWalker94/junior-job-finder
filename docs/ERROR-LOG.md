# Error log

Problems I hit while building this app, what caused them, and how I fixed them. Newest at the bottom.

## 1. Next.js warned that my page loads slower than it could (2026-12-16)

**What I saw:** a red "Blocking Route" warning in the dev overlay (Next.js 16.5.2).

**Why it happened:** the page reads `?entry=` from the URL at the top. That value is only known when someone visits, so Next can't build any of the page ahead of time. The page still worked, it just couldn't load as fast as it could.

**How I fixed it:** added `export const instant = false` to `src/app/page.tsx` to accept that on purpose for now. The better fix is to wrap the part that reads the URL in `<Suspense>`. I'll do that once the page has more in it.

**Rule:** with `cacheComponents` on, read `searchParams` inside `<Suspense>`, not at the top of a page.

## 2. Job cards showed through the sticky list header (2026-12-17)

**What I saw:** scrolling the job list, the card text ("Acme Digital, Remote (US)") showed on top of the "Jobs, 6 results" header, even though the header has a white background.

**Why it happened:** each card is `position: relative`, and the header is `position: sticky`. Both are positioned with no z-index, so the browser paints them in page order. The cards come after the header, so they were drawn over it.

**How I fixed it:** added `z-10` to `.pane-head` in `src/styles/layout.css`, so the header always paints above the cards.

**Rule:** a sticky header over positioned content needs its own z-index. A solid background alone is not enough.

## 3. On a phone, an open job hid the list and was hard to leave (2026-12-17)

**What I saw:** tapping a job showed only its details. The list was gone, the only way out was small grey text, and the menu bar sat in the middle of the screen.

**Why it happened:** the CSS hid the list whenever a job was open. The `<main>` did not stretch, so the bottom bar followed the content instead of the screen bottom. And a Next `<Link>` keeps the scroll position when only `?entry=` changes, so a job tapped far down the list would open off screen.

**How I fixed it:** the details now show above the list (CSS `order`), with a real Close button. `<main>` got `flex-1`, and card links end in `#detail` so the page scrolls to the details.

**Rule:** on a phone, never trap the user in a view. Keep a visible way out, and check where the scroll lands after a navigation.

## 4. "Remote, CA" was read as a city in California (2026-12-17)

**What I saw:** a job with location "Remote, CA" failed for my home state (Florida) as "remote limited to CA, not FL". "CA" alone can mean Canada, so it should have come back unknown.

**Why it happened:** `findStates` in `src/lib/matching/usGate.ts` only trusts an ambiguous code like CA after a city ("Fresno, CA"). The guard meant to block "Remote" was a lookbehind, `(?<!remote)`, which checks the text *before* the word. Nothing comes before "Remote", so the guard passed and the word "Remote" itself was taken as the city.

**How I fixed it:** wrote a failing test first (`expected 'fail' to be 'unknown'`), then moved the guard after the word edge and turned it into a lookahead: `\b(?!(?:remote|Remote|REMOTE)\b)[A-Za-z]+`. The `\b` inside keeps real names like "Remoteville, CA" working. 43 tests green.

**Rule:** a guard can read right and still check the wrong spot. Lookbehind = "not preceded by", lookahead = "not followed by". To check a word itself, stand at its edge and look ahead.

## 5. The US gate trusted the header over the job description (2026-12-19)

**What I saw:** I ran the gate on about 2,200 real postings. It removed 168 jobs as "remote limited to NY, not FL" because the header said "New York, NY (HQ) (Remote)". Several of them were US-wide remote. It also kept "Munich, DE" (read as Delaware), "Dublin, IE" and "Toronto, ON", and it would have removed a US-wide job because its privacy notice mentioned "residents of California".

**Why it happened:** the gate read one state next to "remote" as a residency rule. From my own job search, that state is usually just the HQ: I was hired from Maryland on an "Arizona remote" posting. The real rule is a sentence like "must reside in" followed by states. The gate also had no idea that a code after a foreign city is a country or province.

**How I fixed it:** wrote 14 failing tests from the real strings first. Then: a residency sentence with state names or codes decides first, one state in the header now gives "unknown, likely the HQ", a list of states still fails, and country or province codes after a city fail unless a US state is named too. Dropped "residents of" because legal notices use it. On the same 2,200 postings: 168 jobs came back, 43 foreign jobs are now caught, and every new "fail" I checked was right. 79 tests green.

**Rule:** test on real data, not only on examples I made up. Each new batch of real postings showed a case my samples never had, and a loose phrase ("residents of") matches boilerplate as easily as rules.
