# Error log

Problems I hit while building this app, what caused them, and how I fixed them. Newest at the bottom.

## 1. Next.js warned that my page loads slower than it could (2026-12-16)

**What I saw:** a red "Blocking Route" warning in the dev overlay (Next.js 16.5.2).

**Why it happened:** the page reads `?entry=` from the URL at the top. That value is only known when someone visits, so Next can't build any of the page ahead of time. The page still worked, it just couldn't load as fast as it could.

**How I fixed it:** added `export const instant = false` to `src/app/page.tsx` to accept that on purpose for now. The better fix is to wrap the part that reads the URL in `<Suspense>`. I'll do that once the page has more in it.

**Rule:** with `cacheComponents` on, read `searchParams` inside `<Suspense>`, not at the top of a page.
