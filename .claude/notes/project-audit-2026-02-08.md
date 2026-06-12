# Shas by Six - Project Audit (2026-02-08)

## Executive Summary

Built in a single intense day (Oct 8-9, 2025), dormant for 4 months. The full-stack skeleton is surprisingly solid but the **core product value** - breaking each amud into 6 sections - is only **0.14% done** (15 of 10,698 amudim have sections, all in Berachos 2a-9a).

## What's Working

### Backend (Complete)
- Auth system (register/login/logout, JWT, role-based: viewer/editor/admin)
- Masechtot listing/detail API
- Amudim API with text loaded from 109 JSON files (66MB, 37 masechtot)
- Sections CRUD (editor/admin only)
- Progress tracking (toggle/complete per section)
- Text service with Sefaria key formula and in-memory caching
- Security basics (Helmet, CORS, rate limiting)
- Error handling middleware

### Frontend (Complete)
- Auth flow (login/register/logout with JWT)
- Router with auth guards and role checks
- Masechtot browser grouped by 6 sedarim with progress bars
- Masechet detail view (table with 6 section columns, color-coded)
- **AmudView** - sophisticated 3-column Talmud layout (Tosafot | Gemara | Rashi), per-segment commentary toggling, dibur hamatchil highlighting, section color-coding
- Section editor with TWO modes: visual click-on-text + form-based
- Progress view with per-masechet cards
- 800-line design system with Hebrew RTL, responsive breakpoints

### Infrastructure
- Render deployment configured (render.yaml)
- SQLite DB with proper schema (6 tables, constraints, indexes)
- 109 JSON text files covering 37 masechtot

## What's Broken

1. **Sefaria import route** - SQL references columns that don't exist (`sefaria.js:75-79`)
2. **`npm run import:data`** - references non-existent `scripts/import-json-data.js`
3. **`total_amudim` seed data** - wrong for every masechet (~2x off)
4. **No progress toggle UI** - `AmudView` has the function but no button in template
5. **Shekalim** - seeded in DB but no JSON data (will error if accessed)
6. **Berachos 9a** - only 5 sections (should be 6)

## What's Not Started

- Admin dashboard (pure placeholder: "coming soon")
- User management API/UI
- Search functionality
- Session cleanup (32 expired sessions sitting in DB)
- Migration system
- Tests (zero unit tests, stub e2e only)
- CI/CD pipeline
- Error monitoring/logging
- `.env.example` template

## Key Issues

- **Section coverage: 0.14%** - this IS the product and it barely exists
- **Archive bloat**: 432MB (178MB legacy PHP node_modules in git)
- **Unused puppeteer** in root package.json
- **Unbounded text cache** - no eviction, grows forever
- **Rate limiter too aggressive** - 100 req/15min for an SPA
- **N+1 query** in sections route
- **CSS inconsistencies** - font conflicts, dead CSS, variable duplication
- **No 404 route** in frontend
- **Missing `dirty-change` emit** declaration in SectionForm

## The Honest Assessment

The app is an impressive prototype built in one day. The reading experience (AmudView) is genuinely sophisticated. But the elephant in the room is that **the core differentiator - 6-section breakdowns - exists for exactly 15 amudim out of 10,698**. Everything else (auth, admin, search, tests) is secondary to this fundamental content gap.

The question isn't "what features to build next" - it's "how do you plan to define sections for 10,683 more amudim?" That's either:
1. Manual editor work (infeasible at this scale)
2. AI-assisted section generation (most realistic)
3. Community/crowdsourced editing
4. Some heuristic auto-division algorithm

Until that's solved, everything else is polish on an empty shelf.
