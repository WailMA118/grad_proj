# AGENTS.md — MOGvisitAI

## Project Overview
**MOGvisitAI** — AI system for predicting MOGAD relapse risk (12/24 months) with doctor-reviewed results.
- **Stack**: Static HTML/CSS/JS prototypes (no build system yet). Docs specify React + TypeScript + Vite + Tailwind as intended stack.
- **Roles**: Patient, Secretary, Doctor — each with distinct dashboards and permissions.
- **Status**: Research prototype. Frozen ERD/schema in `docs/MOGAD_ERD_Final_Schema.md`.

## Key Documentation (read these first)
| File | Purpose |
|------|---------|
| `docs/01-project-overview.md` | Product vision, users, constraints |
| `docs/02-requirements.md` | FR/NFR with UI implications, role matrix |
| `docs/03-roles-screens-flows.md` | Screen inventory, key flows (F1–F9), edge cases |
| `docs/04-data-models-and-api.md` | TypeScript interfaces, suggested REST API, mock contract |
| `docs/05-ui-ux-guidelines.md` | Clinical communication rules, UX principles, suggested structure |
| `docs/MOGAD_ERD_Final_Schema.md` | **Frozen** 23-entity DB schema (DBML included) — do not modify. One approved change on 2026-12-18: `MRI_AI_LESION` and `MRI_AI_ANALYSIS.mask_path` |

## Current State
- Two HTML prototypes in `ui/`: `home_page.html` (marketing + login modal), `login_page.html`
- No package.json, no CI, no tests, no lint/typecheck
- Backend/API does not exist — frontend works against a mock layer (see doc 04)

## Critical Rules for Agents
1. **Schema is frozen** — use exact entity/attribute names from ERD (e.g., `dic_path`, `risk12m`, `risk24m`). No additions/removals.
2. **Risk categories (Low/Moderate/High) come from backend** — UI must not hard-code thresholds.
3. **Doctor-only actions**: Run prediction, validate record, approve for patient. Enforce in routing + UI.
4. **Patient sees only approved results** — empty state: "No approved results yet".
5. **Always show uncertainty disclaimer** near predictions (doc 05, rule 4).
6. **Show data-used notice** including MRI yes/no + last update date.
7. **Disabled-with-reason** for state-dependent actions (e.g., "Run prediction" disabled → "Record must be validated first").
8. **No PHI in URLs, logs, page titles** — sticky patient header (name + ID) on patient-context screens.

## Development Commands (when stack is initialized)
```bash
# Intended (from doc 05):
npm create vite@latest . -- --template react-ts
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
# Add: react-router, @tanstack/react-query, react-hook-form, zod, recharts, i18next
```

## Mock API Layer
Build against `docs/04-data-models-and-api.md` suggested endpoints. Use MSW or in-memory adapter with sample data covering:
- Patient with 0 / 1 / 3 predictions
- Patient with insufficient data
- Patient without MRI

## Open Questions (doc 03, section 5)
- Test results upload: Secretary + Doctor?
- Doctor manages demographics?
- Approval UI for patient visibility?
- MRI formats/size limits?
- Arabic/English/RTL support?
- Doctor/Secretary account registration?

## Definition of Done (per screen, from doc 05)
- [ ] Requirement IDs listed in PR
- [ ] Role permissions enforced (routing + UI)
- [ ] Loading / empty / error / success states
- [ ] All alt flows from doc 03 handled
- [ ] Responsive + keyboard accessible
- [ ] No PHI in logs/URLs
- [ ] Strings externalised for i18n