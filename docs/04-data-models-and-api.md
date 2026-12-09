# 04 — Data Models & Suggested API Contract

Source: Class diagram (Fig. 4) and ERD (Fig. 18) of the report. The diagrams are small and the ERD is hard to read, so **field lists below are approximate**. Treat them as the frontend's working types and confirm with the backend team. The report does **not** define a REST API, so the endpoints below are a **suggested contract** to build a mock layer against.

## 1. Entities (TypeScript-style)

```ts
type Role = 'patient' | 'secretary' | 'doctor';
type RiskLevel = 'Low' | 'Moderate' | 'High';

interface User {            // base class
  userID: number;
  fullName: string;
  email: string;
  role: Role;               // password never stored/shown in frontend
}

interface Patient extends User {
  dateOfBirth: string;      // ISO date
  gender: string;
  address: string;
  ethnicity: string;
  recordID: number;         // each patient has exactly one MedicalRecord
}

interface Doctor extends User { specialization: string; }
interface Secretary extends User {}

interface MedicalRecord {
  recordID: number;
  diagnosisDate: string;
  dateUpdated: string;
  validated: boolean;       // doctor validation status (needed for FR-16) — assumed field
}

interface ClinicalEvent {
  eventID: number;
  eventType: 'Attack' | 'Relapse';   // ClinicalEventType enum
  eventDate: string;
  description: string;
  symptoms: string;
  clinicalPhenotype: string;         // e.g. ADEM, optic neuritis, myelitis, encephalitis
}

interface LaboratoryResult {         // includes MOG-IgG
  labID: number;
  testName: string;
  resultValue: string;
  dateTaken: string;
}

interface Treatment {
  treatmentID: number;
  treatmentName: string;
  startDate: string;
  endDate?: string;                  // duration
}

interface MedicalDocument {          // MRI images + reports
  documentID: number;
  fileName: string;
  uploadDate: string;
  source: string;                    // FR-07: who/what uploaded it
  type?: 'MRI' | 'Report';           // assumed
}

interface Appointment {
  appointmentID: number;
  appointmentDate: string;
  status: string;                    // e.g. Booked / Modified / Cancelled (values not specified)
}

interface MedicalTest {
  testID: number;
  testName: string;
  requestDate: string;
  status: string;                    // e.g. Requested / ResultAvailable (values not specified)
}

interface TestResult {
  resultID: number;
  resultDate: string;
  resultValue: string;
}

interface Notification {
  notificationID: number;
  message: string;
  date: string;
  status: string;                    // read/unread assumed
}

interface Prediction {
  predictionID: number;
  predictionDate: string;
  probability12Months: number;       // percentage
  probability24Months: number;
  riskLevel12Months: RiskLevel;      // backend decides category
  riskLevel24Months: RiskLevel;
  responsibleDoctor: string;
  // optional, if backend supports them:
  estimatedTimeToRelapse?: string;
  explanation?: PredictionExplanation;
  recommendations: Recommendation[];
  dataUsed: PredictionData;          // snapshot of inputs
  mriUsed: boolean;                  // assumed, to show the "MRI not used" notice
  status: 'draft' | 'saved' | 'approved';   // assumed (needed for patient-visibility rule)
}

interface PredictionData {           // snapshot of data used
  dataID: number;
  dataSnapshotDate: string;
  preprocessingSteps?: string;
  data?: unknown;
}

interface PredictionExplanation {    // only when model supports XAI
  explanationID: number;
  factors: { name: string; kind: 'clinical' | 'imaging'; importance: number; direction?: 'increases' | 'decreases' }[];
}

interface Recommendation { recommendationID: number; text: string; }

interface MedicalReport {
  reportID: number;
  reportDate: string;
  reportType: string;
}
```

Relationships to respect in UI: User→(Patient|Doctor|Secretary); Patient 1—1 MedicalRecord; MedicalRecord 1—* (ClinicalEvent, Treatment, LaboratoryResult, MedicalDocument); Patient 1—* Appointment, MedicalTest; MedicalTest 1—* TestResult; Prediction links AIModel + PredictionData; Prediction 1—* Recommendation, 0..1 Explanation, may have MedicalReport(s); MRI analysis produces imaging features used by prediction.

## 2. Suggested REST API (mock first)

| Area | Endpoint | Role |
|---|---|---|
| Auth | `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` | all |
| Profile | `GET/PUT /profile` | all |
| Patients | `POST /patients` (creates account + record), `GET /patients?search=`, `GET/PUT /patients/:id` | secretary (create), doctor/secretary |
| Record | `GET /patients/:id/record`, `PUT /patients/:id/record` | doctor |
| Record sub-resources | `/patients/:id/events`, `/labs`, `/treatments` (GET/POST/PUT) | doctor |
| Validation | `POST /patients/:id/record/validate` → `{valid, issues[]}` | doctor |
| Documents | `POST /patients/:id/documents` (multipart), `GET /patients/:id/documents` | patient (own), secretary, doctor |
| MRI | `POST /patients/:id/mri`, `GET /patients/:id/mri/:mriId/status` | doctor/staff |
| Appointments | `POST /appointments`, `GET /appointments`, `PUT/DELETE /appointments/:id` | patient (create), secretary (manage) |
| Tests | `POST /patients/:id/tests`, `POST /tests/:id/results`, `GET /patients/:id/tests` | doctor (request), staff (results) |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read` | patient |
| Prediction | `GET /patients/:id/predictions/readiness` → `{ready, missing[]}` | doctor |
| | `POST /patients/:id/predictions` (run) → async job or result | **doctor only** |
| | `GET /patients/:id/predictions`, `GET /predictions/:id` | doctor (all), patient (approved only) |
| | `POST /predictions/:id/save-report`, `POST /predictions/:id/approve` | doctor |
| | `GET /patients/:id/predictions/compare?ids=` | doctor |
| Reports | `GET /predictions/:id/report` (HTML/PDF) | doctor / permitted |

### API handling rules
- Enforce roles **on the server**; frontend hiding is UX only.
- Expect `401` (re-login), `403` (not permitted), `404`, `422` (validation errors with field messages), `5xx` (retry).
- Prediction may be slow → support polling/loading states (NFR-01).
- Provide a mock service (e.g. MSW or a simple in-memory adapter) with realistic sample data: a patient with 0 predictions, 1 prediction, 3 predictions; a patient with insufficient data; a patient without MRI.

## 3. Assumptions to confirm with backend
- Risk **categories and thresholds** come from backend.
- The "approved" status is a field on Prediction (or Report).
- Allowed MRI formats/size; token/session mechanism; pagination format.
- Whether `estimatedTimeToRelapse` and `explanation` are returned.
