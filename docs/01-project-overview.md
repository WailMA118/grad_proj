# 01 — Project Overview

## Identity
- **Name:** MOGvisitAI
- **Title:** An Artificial Intelligence Model for Predicting MOGAD Relapse Risk and Timing
- **Institution:** Palestine Technical University – Kadoorie (Tulkarm), College of IT and AI, Dept. of AI and Computer Science
- **Academic year:** 2026–2027
- **Development model:** Agile. Version control: Git + GitHub.
- **Status:** research prototype — not for real clinical use without validation.

## The problem (short)
MOGAD is a rare inflammatory CNS disease with an unpredictable course: some patients have one attack, others relapse repeatedly (≈30–50% of children) and accumulate disability. Relevant data (MRI, clinical history, MOG-IgG, treatment history) is fragmented across visits and records. Doctors need help identifying high-risk patients and planning personalised follow-up.

## The solution
A web system that:
1. Stores each patient's electronic medical record (clinical history, attacks/relapses, labs incl. MOG-IgG, treatments, uploaded documents, MRI).
2. Lets the **doctor** validate the record and then run an **AI prediction**.
3. Returns **relapse probability at 12 and 24 months** (percentage + Low/Moderate/High), the **most influential factors** (explainability, when supported), and **personalised follow-up recommendations** for the doctor to review.
4. Keeps **prediction history** per patient so doctors can compare predictions and monitor risk over time, and print reports.
5. Supports appointments, medical-test requests/results and notifications.

Prediction output (conceptual): individual relapse-risk estimate, (optionally) predicted time to next relapse, influential factors, follow-up recommendations.
> Note: Objectives mention "estimated time to next relapse", but the formal FR-16/17 only require 12/24-month probabilities. Build the UI so a "time to next relapse" field can be shown **if the backend returns it** (see doc 04).

## Users (3 roles)
| Role | Who | Main goals |
|---|---|---|
| **Patient** | MOGAD patient (children and adults; a guardian may act for a child — not specified, see open questions) | Upload files, book appointments, receive notifications, view own profile, view **approved** results/recommendations |
| **Secretary** | Clinic administrative staff | Create patient accounts (+ auto-create medical record), manage patient info, manage/modify appointments, manage test results |
| **Doctor** | Treating neurologist | Review/validate records, update clinical data, request tests, run AI prediction, review results, compare history, print reports |

The **AI model is internal** — it is NOT an actor and has no UI of its own.

## PACT-style context for UI decisions
(The PACT section in the report is empty; derived from the rest of the report.)
- **People:** clinicians with limited time and possibly little AI familiarity; secretaries doing data entry; patients (varied digital literacy, possibly distressed).
- **Activities:** data entry, document upload, record validation, prediction review, longitudinal monitoring, scheduling.
- **Context:** clinic/hospital desktop use for doctor and secretary (primary); patients likely on mobile → **responsive design required**. Sensitive medical data → privacy-first.
- **Technologies:** web app; MRI upload (DICOM/NIfTI/image — format not specified); PDF/report upload; printable reports.

## Constraints that affect the UI
- Predictions depend on data quality/completeness. If key data or MRI are missing the system may not produce a reliable result → UI must **guide users on required data, supported formats and missing information**.
- The system **will not**: give a definitive diagnosis, prescribe treatment, give the exact date of a future relapse, or cover disability progression / treatment response.
- Must **communicate uncertainty**: low risk ≠ guaranteed relapse-free; high risk ≠ relapse will occur. Emphasise clinical review.
- Clinicians have limited time → **simple, understandable interface**.
- Sensitive data → anonymisation/pseudonymisation, secure storage, restricted access, consent.

## Out of scope for the UI
Model training, preprocessing pipeline, feature extraction, database internals (these are backend/ML concerns). The frontend only triggers them and displays results/status.
