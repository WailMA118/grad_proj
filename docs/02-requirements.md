# 02 — Requirements (FR + NFR) with UI implications

Source: Chapter 2 (§2.4) of the MOGvisitAI report. Requirement IDs are the official ones — reference them in code comments / PR notes.

**Global precondition (from the report):** before any AI relapse prediction, the relevant medical data must be **complete, accurate, and clinically validated by the doctor**.

---

## Functional Requirements

| ID | Requirement (from report) | Actor(s) | UI implication |
|---|---|---|---|
| **FR-01** Patient Registration | Secretary creates patient accounts. | Secretary | "New patient" form (personal + demographic info), validation, duplicate-account detection, success confirmation. Creates the medical record automatically. |
| **FR-02** Profile Management | Patients, secretaries, doctors view/update personal info per permissions. | All | Profile page per role; editable fields depend on role. |
| **FR-03** Medical Record Management | Electronic medical record per patient: MOGAD history, previous attacks, relapses, symptoms, clinical phenotypes, lab results incl. **MOG-IgG**, previous & current treatments with durations. | Doctor (edit), others view per permission | Record page with sections/tabs: History & Events (attacks/relapses), Symptoms/Phenotype, Labs (MOG-IgG etc.), Treatments (start/end), Documents, MRI. |
| **FR-04** Patient Information | Store personal + demographic info. | Secretary/Doctor | Demographics section (date of birth, gender, address, ethnicity, contact). |
| **FR-05** Medical File Upload | Patients and authorised medical staff upload **MRI images and medical reports**. | Patient, Secretary, Doctor | Upload component: drag-drop, type/size validation, progress, error states ("unsupported file", "upload failed", "unauthorised"). |
| **FR-06** Record Review & Update | Doctors review/validate uploaded docs and clinical info; update records during follow-up visits. | Doctor | "Validate record" action + status badge (Not validated / Validated); flag missing/invalid/inconsistent fields for correction before validation. |
| **FR-07** Document Tracking | Record **source** and **upload date** of each document. | System → shown to all with access | Document list columns: name, type, source (who/what uploaded), upload date, linked patient. |
| **FR-08** Appointment Booking | Patients book appointments. | Patient | Booking form/calendar; confirmation; handle "slot unavailable". |
| **FR-09** Appointment Management | Secretary manages, modifies, organises appointments. | Secretary | Appointment list/calendar, modify, cancel; changes trigger notification to patient. |
| **FR-10** Medical Test Requests | Doctors request tests for patients. | Doctor | "Request test" form (test name, patient, notes); status tracking. |
| **FR-11** Test Results Management | Authorised medical staff upload results and link to patient records. | Medical staff (Secretary per use-case diagram "Manage Test Results"; see open questions) | Result upload/entry form linked to a test request; shows in record. |
| **FR-12** Notifications | Notify patients of appointments, requested tests, available results. | Patient | Notification bell + list (message, date, read/unread status). |
| **FR-13** MRI Feature Extraction | Extract features from original MRI when accessible/suitable. | System | UI shows MRI processing status (uploaded → validated → processing → features stored / failed). No extraction logic in frontend. |
| **FR-14** Clinical Data Analysis | Analyse clinical history and follow-up records. | System | Status/summary only. |
| **FR-15** Preprocessing & Integration | Preprocess/integrate clinical + MRI-derived data before the model. | System | "Data readiness" indicator (see Run Prediction screen). |
| **FR-16** AI Relapse Prediction | **Only doctors** can start prediction after validating data; estimates probability of next relapse within **12 and 24 months**. | Doctor | "Run AI prediction" button visible/enabled **only for doctors**, **only** when record validated and data sufficient. Loading/progress state. |
| **FR-17** Risk Classification | Show probabilities as **percentages**; classify risk as **Low / Moderate / High**. | Doctor (Patient if approved) | Two risk cards (12m, 24m) with % + colour-coded category + text label (not colour alone). |
| **FR-18** Explainable AI | Identify/display most influential factors **when supported by the model**. | Doctor | "Influential factors" panel (ranked list/bar chart: clinical + imaging factors). Hide gracefully if not provided. |
| **FR-19** Follow-up Recommendations | Personalised medical follow-up recommendations for the doctor to review as decision support. | Doctor (Patient if approved) | Recommendations list, labelled "decision support — for doctor review". |
| **FR-20** History, Monitoring, Reports | Per-patient prediction history (date, responsible doctor, data used); compare previous vs current; monitor risk over time; authorised users view/print medical records and prediction reports. | Doctor (+Patient limited) | History table + **compare** view (needs ≥2 predictions) + **risk-over-time chart** + report view with **print** (print stylesheet / PDF). |

---

## Non-Functional Requirements

### Product
| ID | Requirement | UI implication |
|---|---|---|
| **NFR-01** Performance | Prediction results in acceptable response time. | Async prediction with loading/progress state; never freeze the UI; timeout/error + retry. Fast page loads, lazy-load heavy views (MRI, charts). |
| **NFR-02** Reliability | Reliable storage/retrieval of records, files, predictions. | Clear save confirmations; surface failures; no silent data loss; keep "pending" state if saving a report fails (UC-06). |
| **NFR-03** Security | Secure authentication + **role-based access control**; each role accesses only permitted functions/data. | Route guards, role-based menus, hide forbidden actions, handle 401/403, session expiry + logout, no sensitive data in URLs/localStorage logs. |
| **NFR-04** Privacy | Confidentiality of personal/medical info. | Mask data where appropriate, auto-logout on inactivity (suggested), no PHI in analytics/console logs, no PHI in page titles. |
| **NFR-05** Usability | User-friendly interface for patients, secretaries, doctors. | Role-specific simple dashboards, clear labels, minimal clicks to common tasks. |
| **NFR-06** Availability | Accessible whenever medical follow-up is needed. | Graceful offline/error pages; friendly "service unavailable" states. |
| **NFR-07** Data Integrity | Accurate, consistent records; prevent wrong patient↔file associations. | Always show the **patient name + ID header** on any patient-context screen; confirm patient before upload/validate/predict; validation on forms. |
| **NFR-08** Backup & Recovery | Regular backups/recovery. | Backend concern; no direct UI work. |
| **NFR-09** Interpretability | *Should* give understandable explanations of AI results when supported. | Plain-language factor explanations; avoid raw model jargon. |
| **NFR-10** Scalability | Support growth in patients, records, predictions. | Paginated/searchable tables, virtualised long lists, no loading everything at once. |

### Organisational
| ID | Requirement | UI implication |
|---|---|---|
| NFR-11 | Agile methodology | Deliver in small vertical slices. |
| NFR-12 | Use the selected languages/frameworks/tools | (Stack not specified in the report — see doc 05.) |
| NFR-13 | Git + GitHub | Conventional commits, small PRs. |
| NFR-14 | Maintain technical documentation | README + component docs + this folder kept up to date. |

### External
| ID | Requirement | UI implication |
|---|---|---|
| **NFR-15** Medical data privacy regulations | Comply with applicable privacy/protection rules. | Privacy notice, access only by role. |
| **NFR-16** Interoperability | *Should* support exchange with external healthcare sources when compatible. | Keep data layer modular; no hard-coded vendor assumptions. (No UI for this at prototype stage.) |
| **NFR-17** Consent | Data collected/processed per consent/authorisation requirements. | Consent step/flag at registration or first login (suggested); show consent status in the profile/record. |

---

## Requirement → Role matrix (quick reference)

| Capability | Patient | Secretary | Doctor |
|---|:-:|:-:|:-:|
| Login / Logout | ✅ | ✅ | ✅ |
| Manage own profile | ✅ | ✅ | ✅ |
| Create patient account | ❌ | ✅ | ❌ |
| Manage patient information | ❌ | ✅ | ✅ (per use-case diagram) |
| Upload medical files | ✅ | ✅ | ✅ |
| View/validate/update medical record | ❌ (view limited) | ❌ | ✅ |
| Record labs, treatment history | ❌ | ❌ | ✅ |
| Book appointment | ✅ | ❌ | ❌ |
| Manage/modify appointments | ❌ | ✅ | ❌ |
| Request medical test | ❌ | ❌ | ✅ |
| Manage test results | ❌ | ✅ | ✅ (shown in use-case diagram) |
| Receive notifications | ✅ | ❌ (not specified) | ❌ (not specified) |
| **Run AI prediction** | ❌ | ❌ | ✅ **only** |
| View explanation / recommendations | approved only | ❌ | ✅ |
| Prediction history | approved results only | ❌ | ✅ full |
| Compare predictions / monitor progression | ❌ | ❌ | ✅ |
| View & print reports | per permission | ❌ | ✅ |

> The matrix is derived from FRs, the use-case diagram and UC-01…UC-07. Where the report is ambiguous, see "Open questions" in doc 03.
