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
