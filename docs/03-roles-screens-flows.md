# 03 — Roles, Screens & Flows

Derived from: use-case diagram, UC-01…UC-07, sequence diagrams SD1–SD7, activity diagrams (§4.2).

---

## 1. Screen inventory

### Shared / Auth
| Screen | Notes |
|---|---|
| **Login** | Email + password. Invalid → error message → re-enter. Valid → role dashboard (SD-02, activity "User Authentication"). |
| **Logout** | Returns to login page. |
| **My Profile** | View/update personal info per role permissions (FR-02). |

### Secretary
| Screen | Purpose |
|---|---|
| **Secretary Dashboard** | Shortcuts: new patient, search patient, today's appointments, pending test results. |
| **Patient Management** | Choose operation: **Add / Search / Update** (activity "Patient Management"). |
| **New Patient Form** | Personal + demographic info → validate → create account + medical record (UC-01). |
| **Patient Search & Select** | Search; "patient not found" message → retry; select → continue with patient record. |
| **Edit Patient Information** | Update & save. |
| **Appointments Management** | List/calendar; modify; cancel (SD-04). |
| **Test Results Management** | Upload/enter results and link to the patient's record (FR-11). |
| **Upload Medical Files** | For a chosen patient (UC-02). |

### Doctor
| Screen | Purpose |
|---|---|
| **Doctor Dashboard** | Patient list/search, records pending validation, recent predictions, requested tests awaiting results. |
| **Patient Medical Record** | Tabs: Overview · Clinical Events (attacks/relapses) · Symptoms & Phenotype · Labs (MOG-IgG) · Treatments · Documents · MRI · Tests · Predictions. |
| **Record Review / Validation** | Review uploaded docs + clinical info, validate, update; missing/inconsistent items flagged (UC-03, SD-03). |
| **MRI Section** | Upload MRI → validate format/quality → link to patient ID + visit date → processing status → features stored (activity "MRI Upload and Processing"). |
| **Clinical Data Entry/Update** | Enter longitudinal data → completeness/consistency check → fix missing/inconsistent values (activity "Clinical Data Processing"). |
| **Request Medical Test** | Form → notification to patient (SD-05). |
| **Run AI Prediction** | Data-readiness check → run → progress → results (UC-05, SD-06). |
| **Prediction Results** | 12m & 24m risk (% + level), influential factors, recommendations, save report (UC-06). |
| **Prediction History** | List with date, responsible doctor, input-data snapshot, risk levels (UC-07, SD-07). |
| **Compare & Monitor** | Compare predictions; risk-over-time chart; **disabled if <2 predictions**. |
| **Report View / Print** | Printable medical + prediction report (FR-20). |

### Patient
| Screen | Purpose |
|---|---|
| **Patient Dashboard** | Next appointment, notifications, latest approved result summary. |
| **Book Appointment** | Request appointment (SD-04). |
| **My Appointments** | View status/changes. |
| **Upload Medical Files** | Upload reports/MRI to own record. |
| **Notifications** | Appointments, test requests, results available (FR-12). |
| **My Results** | Only **doctor-approved** prediction results + recommendations; empty state: "No approved results yet" (UC-07). |
| **My Profile** | FR-02. |

---

## 2. Key flows (step by step)

### F1 — Patient registration (UC-01, SD-01)
1. Secretary (authenticated) opens New Patient.
2. Enters personal + demographic info.
3. System validates → creates patient account → creates linked medical record → confirmation.
- **Alt:** missing/invalid fields or account already exists → show message, request correction (loop back).

### F2 — Login (SD-02)
1. Enter email + password → validate.
2. Valid → role dashboard. Invalid → error, re-enter.
3. Optional logout → login page.

### F3 — Upload medical files (UC-02, SD-03)
1. User selects patient record (patients: own record only) → chooses file → upload.
2. System checks file; records **source** and **upload date**; links to correct patient.
- **Alt:** unsupported file / failed upload / unauthorised → reject with explanatory message.

### F4 — Doctor manages medical record (UC-03)
1. Doctor opens record, reviews clinical info + documents.
2. Validates; updates follow-up findings (attacks, relapses, symptoms, labs, treatments). Save.
- **Alt:** missing/invalid/inconsistent info flagged for correction **before validation**.

### F5 — Appointments & tests (UC-04, SD-04, SD-05)
- Patient books → confirmation notification.
- Secretary modifies/cancels → patient notified.
- Doctor requests test → patient notified.
- Authorised staff upload result → linked to record → patient notified "result available".
- **Alt:** slot unavailable, incomplete test info, failed upload → report + require correction/resubmission.

### F6 — MRI upload & processing (activity diagram)
Open MRI section → upload scan(s) → validate format/quality → (invalid → error → correct/re-upload) → link to patient ID + visit date → preprocess → extract features → store features. UI shows each status.

### F7 — Run AI relapse prediction (UC-05, SD-06) ⭐ most important
1. Doctor selects patient → **validate medical record** (if invalid → stop, show why).
2. Doctor clicks **Run prediction**.
3. System checks data completeness:
   - **Insufficient required data → prediction does NOT start.** Show "additional data required" + list of what is missing + link back to data entry.
   - **MRI unavailable/unsuitable → continue using other sufficient supported data**; show a notice that MRI was not used.
4. System preprocesses, integrates MRI features + clinical data, runs model.
5. Display: **12-month %, 24-month %, risk levels**, influential factors (**if supported — else hide**), follow-up recommendations.
6. Prediction + recommendations + date + responsible doctor + input data are **stored automatically**.

### F8 — Review results & save report (UC-06)
1. Doctor reviews results, factors, recommendations.
2. **Saves prediction report** to patient record.
- **Alt:** results incomplete or save fails → message, report stays **pending**.
- **Approval:** patients only see results the doctor has **approved** (UC-07). The UI needs an explicit "Approve for patient" action (assumed; see open questions).

### F9 — History, compare, monitor, print (UC-07, SD-07)
1. Doctor selects patient → sees history (date, doctor, data snapshot, risk levels).
2. Compare predictions → risk progression view (chart + table of deltas).
3. Generate medical report → view → optional **print**.
- **Alt:** no history → message. **Comparison unavailable with <2 predictions.**
- Patient: sees only approved results + recommendations; none → "No approved result yet".

---

## 3. Prediction Results screen — layout spec

Must contain (FR-17/18/19, NFR-09):
1. **Header:** patient name + ID, prediction date, responsible doctor, status (Draft / Saved / Approved for patient).
2. **Two risk cards:** "12-month relapse risk" and "24-month relapse risk" → big % + category badge (Low/Moderate/High) + short plain-language text.
3. **Uncertainty/disclaimer banner** (always visible): decision support only; low risk ≠ no relapse; high risk ≠ relapse will occur; doctor judgement required.
4. **Data-used notice:** which data sources were used (clinical, MRI yes/no, labs, last update date). If MRI wasn't used → say so.
5. **Influential factors panel** (optional): ranked factors, clinical vs imaging tag, direction (raises/lowers risk) if provided.
6. **Follow-up recommendations** list (for doctor review).
7. **Actions:** Save report · Approve for patient · Compare with previous · Print.
8. *(Optional, if backend provides)* estimated time to next relapse.

Risk thresholds (what % = Low/Moderate/High) are **not defined in the report** → the backend should return the category; the UI must not hard-code cut-offs.

---

## 4. Edge cases & empty/error states checklist
- Login failure · session expiry · 403 on forbidden route
- Duplicate patient · invalid/missing fields
- Unsupported file type · failed upload · upload without permission
- Slot unavailable · test info incomplete
- Record not validated → Run Prediction disabled, with reason tooltip
- Insufficient data → prediction not started, list missing items
- MRI missing/unsuitable → fallback notice
- Explainability not provided → panel hidden
- Prediction failed/timeout → retry
- Save report failed → "pending" state
- <2 predictions → Compare disabled with explanation
- No approved result (patient) → empty state
- No notifications / no appointments → empty states

---

## 5. Open questions / assumptions (report is silent or ambiguous)
1. **Who uploads test results?** FR-11 says "authorised medical staff"; the use-case diagram links *Manage Test Results* to Secretary (and Doctor). → Assume Secretary + Doctor.
2. **Can the Secretary upload MRI/files?** UC-02 lists Patient, Secretary, Doctor → yes.
3. **Does the Doctor manage patient demographics?** Use-case diagram shows *Manage Patient Information* for Doctor and Secretary → assume both.
4. **Patient approval of results:** report says patients see only "approved" results but doesn't describe the approval UI → add an explicit "Approve for patient" action for doctors.
5. **Notifications for Secretary/Doctor:** only patient notifications are specified.
6. **Guardian/parent access for child patients:** not specified (children are a large share of MOGAD patients).
7. **Registration of doctor/secretary accounts:** not specified → assume admin/seeded accounts, no UI.
8. **Time-to-next-relapse display:** in objectives but not in FRs → optional field.
9. **Interface language (Arabic/English/RTL):** not specified → decision needed (see doc 05).
10. **Accepted MRI formats and max file size:** not specified → make configurable; default accept DICOM (zip), NIfTI, PNG/JPG for previews; PDF for reports.
