# 05 — UI / UX Guidelines

Chapter 4.4 (User Interface Design) and 4.7 (tools/frameworks) of the report are **empty templates**, so this file combines what the report states (usability constraints, NFRs, clinical-communication rules) with sensible, clearly-marked suggestions.

## 1. What the report explicitly says about the UI
- Interface must be **simple and understandable** — clinicians have limited time and may not be familiar with AI tools (§1.6.4).
- Present predictions clearly **with uncertainty, influential factors, and follow-up suggestions**.
- Give **clear guidance on required data, supported formats, and missing information**.
- Show an **explicit emphasis on clinical review**; the system supports, never replaces, clinical judgement.
- Three architecture layers: Presentation (frontend) → Application (backend + ML modules) → Data layer. The frontend talks to the backend only through an API.
- Demonstration chapter implies these visible stages: Home page · Input/processing initialization · Preprocessing stage · Processing stage · Feature extraction · Model output · Results display · Multiple-input testing. → Show **pipeline progress** in the Run Prediction screen (validating → preprocessing → MRI feature extraction → integrating → predicting → done).

## 2. Clinical communication rules (must follow)
1. Always show **both horizons**: 12-month and 24-month.
2. Show **% and category** together; use **colour + text + icon** (never colour alone).
3. Suggested colour semantics: Low = green, Moderate = amber, High = red (final palette is up to the designer; keep them distinguishable for colour-blind users).
4. Persistent disclaimer near results: *"Decision-support estimate. Not a diagnosis. A low risk does not guarantee the patient will remain relapse-free; a high risk does not confirm a relapse will occur. Clinical review required."*
5. Wording: say "estimated risk", "may", "associated with" — never "will relapse" / "is safe".
6. Label recommendations as **suggestions for the doctor to review**.
7. For patients: show approved results in **plain, calm, non-alarming language**, with a note to discuss with their doctor. Don't show raw model internals.
8. Never display exact dates of future relapse.
9. Always display **which data was used** and **when it was last updated**; show a notice when MRI was not used.

## 3. UX principles
- **Role-specific dashboards** with the 3–4 most common tasks up front.
- **Patient context always visible**: sticky header with patient name + ID + record status (prevents wrong-patient errors — NFR-07).
- **Progressive disclosure**: summary first, details/factors on demand.
- **Inline validation** with specific, actionable error messages (what is wrong + how to fix).
- **Disabled-with-reason** instead of hidden for actions that depend on state (e.g. "Run prediction" disabled → "Record must be validated first").
- **Loading, empty, error, success** states for every data-driven view.
- **Confirmations** for destructive/important actions (cancel appointment, validate record, run prediction, approve for patient).
- **Responsive**: desktop-first for doctor/secretary; **mobile-first for patient**.
- **Accessibility**: WCAG 2.1 AA target, keyboard navigation, labelled inputs, focus states, sufficient contrast, accessible charts (data table alternative).
- **Printing**: dedicated print stylesheet for the report (no nav, patient header, date, doctor, results, disclaimer).
- **Privacy**: no PHI in URLs, titles, logs; auto-logout on inactivity (suggested); show masked values where useful.

## 4. Charts / data visualisations needed
- Two risk gauges/cards (12m, 24m).
- Influential-factors bar chart (ranked, clinical vs imaging coloured/tagged).
- **Risk-over-time line/step chart** from prediction history (12m and 24m series) with date axis, plus a delta table for comparison.
- Optional timeline of attacks/relapses and treatments on the record Overview.
- MRI viewer: at minimum, list + preview/thumbnail and processing status (a full DICOM viewer is out of scope unless requested).

## 5. Decisions still needed (not specified in the report)
| Topic | Suggestion (change freely) |
|---|---|
| **Framework** | React + TypeScript + Vite; Tailwind or similar; React Router; TanStack Query; React Hook Form + Zod; Recharts. (The report leaves §4.7 empty.) |
| **Language** | Probably English UI for clinical terms; build **i18n + RTL support** from day 1 so Arabic can be added. Confirm with the team/supervisors. |
| **Design system / branding** | Not defined. Clean, calm, clinical look; neutral palette + one accent. Brand colour could be taken from the report cover title colour (a deep magenta/crimson), but confirm — define tokens (colours, type scale, spacing, radius) in one theme file. |
| **Auth mechanism** | Backend decides (JWT/cookie). Frontend must handle expiry. |
| **Hosting/deployment** | Not specified. |

## 6. Suggested project structure
```
src/
  app/            # routing, providers, role guards
  features/
    auth/ patients/ records/ documents/ mri/
    appointments/ tests/ notifications/
    predictions/  # run, results, history, compare, report
  components/     # ui kit: RiskCard, RiskBadge, FactorChart, UploadZone, PatientHeader, DisclaimerBanner...
  services/       # api client + mock adapters
  i18n/
  styles/ theme
```

## 7. Definition of done (per screen)
- [ ] Requirement IDs covered are listed in the PR/summary
- [ ] Role permissions enforced in routing + UI
- [ ] Loading / empty / error / success states
- [ ] All alternative flows from doc 03 handled
- [ ] Responsive + keyboard accessible
- [ ] No PHI in logs/URLs
- [ ] Strings externalised for i18n
