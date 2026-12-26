# Deployment Checklist

**Project:** Ampliflow – Actionable Analytics Dashboard  
**Target Platform:** Vercel (Static Vite SPA — output directory `dist/`)

## Completed Pre-Release Tasks
- [x] Strict TypeScript configuration (`"strict": true`) and `@/*` path aliases
- [x] Deterministic simulated dataset (`6` campaigns, `180` UTC days, `1,001` daily records)
- [x] Pure analytics engine, rule-based intelligence, comparison table, lazy drawer, CSV export
- [x] Automated QA suite (`75/75` tests across `16` files passing)
- [x] ESLint clean (`0` errors, `0` warnings) & production build passing (`dist/`)
- [x] `npm audit` clean (`0` vulnerabilities)
- [x] Professional `README.md`, `docs/README.md`, `docs/PR_DESCRIPTION.md` prepared
- [x] Developer-confirmed manual functional testing completed in browser *(automated browser matrix & committed screenshots remain optional post-release)*
- [x] No secrets, tokens, or `localhost` URLs in `src/`

## Pending Manual Release Tasks (Layer 10)
- [ ] Capture standard viewport screenshots (desktop, tablet, mobile, drawer) and add to `docs/screenshots/`
- [ ] Commit & push `feat/actionable-analytics-dashboard` to GitHub
- [ ] Open Pull Request using `docs/PR_DESCRIPTION.md` and merge to `main`
- [ ] Deploy static build on Vercel (framework preset: `Vite`, build: `npm run build`, output: `dist`)
- [ ] Smoke test live Vercel URL on desktop & mobile (zero console errors, CSV download check)
- [ ] Update `README.md` with live Vercel URL, Loom URL, and verified screenshots
- [ ] Record Loom walkthrough & submit internship application
