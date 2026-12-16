# Build log

Davon's running notes: what got built, what broke, how it was fixed, what he learned. Newest at the bottom.
These become the stories for the README, the portfolio entry and interviews.

Entry shape:

```
## 2026-12-16  short title
Built:     what exists now and where
Hurdle:    what went wrong, the exact error if there was one
Fix:       what solved it
Learned:   the rule he carries forward
Commit:    hash or message
```

## 2026-12-15  Research and plan
Built:     `HANDOFF.md`, `docs/SEARCH-LOGIC.md`, `docs/FINDINGS.md`, a tested US-only matcher in `reference/us-gate/`.
Hurdle:    my first ranked search hard-locked so many criteria it returned one result.
Fix:       every criterion became a gate or a suggestion the user toggles. Gates are pass, fail or unknown with evidence.
Learned:   rank by how much matches and show the rest. Only hard-lock what must be true.
