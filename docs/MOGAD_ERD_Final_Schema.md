# MOGAD Clinical System — Final Frozen Database Schema (ERD)

> **STATUS: FROZEN / FINAL.** This schema is approved and must NOT be changed in any way (no adding, removing, renaming, or retyping of entities, attributes, relationships, or enums). AI tools must treat everything below as a fixed specification. If something seems missing or wrong, report it as a note; do not "fix" it.
>
> **Approved change (2026-12-18, team decision):** the MRI pipeline moved to lesion segmentation, so the team added one entity, `MRI_AI_LESION` (one row per lesion found by the segmentation model), and one attribute, `MRI_AI_ANALYSIS.mask_path` (path to the lesion mask file). Both are marked **[added 2026-12]** below. The rest of the schema is unchanged and stays frozen.
>
> Source: the approved ERD diagram (Chen notation, `erd.pdf`). Items marked **[inferred]** were reconstructed from the diagram's layout (cardinality or endpoint was not unambiguous in the text extraction). Data types are **not** specified in the diagram; the types shown are neutral hints only.

## 1. Project context

- Project: an AI system that predicts relapse risk (12 and 24 months) in patients with MOGAD (relapse timing was dropped from scope in 2026-12) (Myelin Oligodendrocyte Glycoprotein Antibody-Associated Disease), by combining MRI findings with longitudinal clinical data. It supports clinicians' decisions; it does not replace them. It is a research prototype.
- Domain: clinic workflow (users, appointments, visits) + clinical registry (attacks, labs, treatment) + MRI (human read + AI/CNN analysis) + prediction layer (risk, recommendations, reports).
- Design principle: every clinical event hangs off `CLINICAL_VISIT` (which belongs to a `MEDICAL_RECORD` of a `PATIENT`), so all data is longitudinal and time-stamped.

## 2. Entity groups (as drawn in the diagram)

| Group | Entities |
|---|---|
| Users & access | USER, DOCTOR, SECRETARY, PATIENT, NOTIFICATION |
| Scheduling | APPOINTMENT |
| Medical record | MEDICAL_RECORD, UPLOADED_RECORD |
| Clinical | CLINICAL_VISIT, ATTACK_EVENT, ATTACK_SYMPTOM |
| Laboratory | TEST_REQUEST, TEST_RESULT, LAB_MEASUREMENT |
| Treatment | TREATMENT_EPISODE |
| MRI | MRI_STUDY, MRI_LESION_FINDING, MRI_AI_ANALYSIS, MRI_AI_PREDICTION, MRI_AI_LESION [added 2026-12] |
| Prediction & output | PREDICTION_RUN, RECOMMENDATION, MEDICAL_REPORT |

Total: 23 entities (22 in the original diagram + MRI_AI_LESION).

## 3. Entities and attributes

Legend: **PK** primary key, **FK** foreign key, `enum` = enumerated attribute (values NOT defined in the diagram), *multi* = multivalued attribute, *composite* = composite attribute, *derived* = derived attribute (dashed in diagram).

### 3.1 USER
Supertype for DOCTOR, SECRETARY, PATIENT (ISA).
| Attribute | Notes |
|---|---|
| id | PK |
| email | |
| role | enum |
| fullname | composite: firstname + lastname |
| firstname | part of fullname |
| lastname | part of fullname |
| phone_number | multivalued |
| is_active | |

### 3.2 DOCTOR
| Attribute | Notes |
|---|---|
| user_id | PK, FK → USER.id |
| specialization | |

### 3.3 SECRETARY
| Attribute | Notes |
|---|---|
| user_id | PK, FK → USER.id |

### 3.4 PATIENT
| Attribute | Notes |
|---|---|
| user_id | PK, FK → USER.id |
| gender | enum |
| date_of_birth | |
| onset_date | disease onset date |
| marital_status | |
| address | |
| ethnicity | |

### 3.5 NOTIFICATION
| Attribute | Notes |
|---|---|
| id | PK |
| user_id | FK → USER.id |
| type | enum |
| message | |
| send_at | |
| read_at | |

### 3.6 APPOINTMENT
| Attribute | Notes |
|---|---|
| id | PK |
| patient_id | FK → PATIENT |
| doctor_id | FK → DOCTOR |
| secretary_id | FK → SECRETARY |
| status | enum |
| notes | |

### 3.7 MEDICAL_RECORD
| Attribute | Notes |
|---|---|
| id | PK |
| patient_id | FK → PATIENT |
| created_at | |
| diagnosis_date | |
| last_update | |

### 3.8 UPLOADED_RECORD
| Attribute | Notes |
|---|---|
| id | PK |
| record_id | FK → MEDICAL_RECORD.id |
| uploaded_by | FK → USER (uploader) [inferred target] |
| source | |
| file_path | |
| uploaded_at | |

### 3.9 CLINICAL_VISIT
| Attribute | Notes |
|---|---|
| id | PK |
| record_id | FK → MEDICAL_RECORD.id |
| doctor_id | FK → DOCTOR |
| appointment_id | FK → APPOINTMENT.id |
| visit_date | |
| visit_type | enum |
| edss | disability score (EDSS) at visit |
| notes | |

### 3.10 ATTACK_EVENT
| Attribute | Notes |
|---|---|
| id | PK |
| visit_id | FK → CLINICAL_VISIT.id |
| attack_number | |
| attack_date | |
| phenotype | enum |
| event_type | enum |
| prodromal_event | multivalued |

### 3.11 ATTACK_SYMPTOM
| Attribute | Notes |
|---|---|
| id | PK |
| attack_id | FK → ATTACK_EVENT.id |
| symptom_code | |
| severity | |
| duration_days | |

### 3.12 TEST_REQUEST
| Attribute | Notes |
|---|---|
| id | PK |
| visit_id | FK → CLINICAL_VISIT.id |
| doctor_id | FK → DOCTOR (requesting doctor) |
| test_type | |
| requested_at | |
| delivery_time | |
| notes | |

### 3.13 TEST_RESULT
| Attribute | Notes |
|---|---|
| id | PK |
| request_id | FK → TEST_REQUEST.id |
| uploaded_by | FK → USER [inferred target] |
| file_path | |
| uploaded_at | |

### 3.14 LAB_MEASUREMENT
| Attribute | Notes |
|---|---|
| id | PK |
| visit_id | FK → CLINICAL_VISIT.id |
| test_result_id | FK → TEST_RESULT.id |
| lab_code | |
| value | |
| abnormal_flag | |
| measurement_date | |

### 3.15 TREATMENT_EPISODE
| Attribute | Notes |
|---|---|
| id | PK |
| visit_id | FK → CLINICAL_VISIT.id |
| treatment_type | enum |
| treatment_code | |
| treatment (name) | treatment name |
| phase | enum |
| route | enum |
| dose | |
| frequency | |
| sessions_count | |
| start_date | |
| end_date | drawn as dashed ellipse (derived) |
| treatment_duration_days | |
| compliance_assessment | |

### 3.16 MRI_STUDY
| Attribute | Notes |
|---|---|
| id | PK |
| visit_id | FK → CLINICAL_VISIT.id |
| study_date | |
| region | enum |
| scanner_type | |
| field_strength | |
| dic_path | path to DICOM files (name written exactly as in diagram) |

### 3.17 MRI_LESION_FINDING
Human (radiologist/doctor) reading of an MRI study.
| Attribute | Notes |
|---|---|
| id | PK |
| study_id | FK → MRI_STUDY.id |
| sequence | enum (MRI sequence, e.g. T1/T2/FLAIR) |
| lesion_count | |
| lesion_volume | |
| read_by | FK → DOCTOR |

### 3.18 MRI_AI_ANALYSIS
AI analysis of an MRI study: one run of a segmentation model (FLAMeS, SCT or A-eye) on one sequence.
| Attribute | Notes |
|---|---|
| id | PK |
| study_id | FK → MRI_STUDY.id |
| sequence | enum |
| model_version | |
| embedding_vector | CNN embedding (optional) |
| mask_path | path to the lesion (or nerve) mask file in file storage [added 2026-12] |
| created_at | |

### 3.19 MRI_AI_PREDICTION
Optional direct output of the AI model for an analysis.
| Attribute | Notes |
|---|---|
| id | PK |
| analysis_id | FK → MRI_AI_ANALYSIS.id |
| target | |
| score | |
| confidence | |

### 3.20 PREDICTION_RUN
| Attribute | Notes |
|---|---|
| id | PK |
| record_id | FK → MEDICAL_RECORD.id |
| visit_id | FK → CLINICAL_VISIT.id |
| model_version | |
| input_snapshot | JSON |
| risk12m | 12-month relapse risk |
| risk24m | 24-month relapse risk |
| risk_level12m | |
| risk_level24m | |
| run_at | |

### 3.21 RECOMMENDATION
| Attribute | Notes |
|---|---|
| id | PK |
| prediction_id | FK → PREDICTION_RUN.id |
| content | |
| notes | |
| created_at | |

### 3.22 MEDICAL_REPORT
| Attribute | Notes |
|---|---|
| id | PK |
| patient_id | FK → PATIENT |
| prediction_id | FK → PREDICTION_RUN.id |
| report_type | |
| report_date | |
| file_path | |

### 3.23 MRI_AI_LESION [added 2026-12]
One lesion found by the segmentation model in an MRI analysis. The region comes from `MRI_STUDY.region` through the analysis. Region summaries (total volume, longest cord lesion, optic nerve measurements per side) stay in `MRI_AI_PREDICTION`.
| Attribute | Notes |
|---|---|
| id | PK |
| analysis_id | FK → MRI_AI_ANALYSIS.id |
| lesion_number | number of the lesion in its mask (connected component label) |
| location | e.g. periventricular, juxtacortical, deep grey matter, brainstem, cerebellum, or vertebral levels for the cord |
| volume | lesion volume |
| length_levels | number of vertebral levels covered (spinal cord only; empty for brain) |
| model_score | mean voxel probability inside the lesion; not calibrated, so not a true probability |

## 4. Relationships

Cardinality format: `A (x) — (y) B` = one A relates to y B's.

| # | Relationship name | From | To | Cardinality | Notes |
|---|---|---|---|---|---|
| 1 | isa | USER | DOCTOR | 1 : 0..1 | specialization |
| 2 | isa | USER | SECRETARY | 1 : 0..1 | specialization |
| 3 | isa | USER | PATIENT | 1 : 0..1 | specialization |
| 4 | receives | USER | NOTIFICATION | 1 : N | |
| 5 | books | PATIENT | APPOINTMENT | 1 : N | |
| 6 | attend | DOCTOR | APPOINTMENT | 1 : N | |
| 7 | manages | SECRETARY | APPOINTMENT | 1 : N | |
| 8 | owns | PATIENT | MEDICAL_RECORD | 1 : 1 | |
| 9 | contains | MEDICAL_RECORD | UPLOADED_RECORD | 1 : N | |
| 10 | has | MEDICAL_RECORD | CLINICAL_VISIT | 1 : N | |
| 11 | leads_to | APPOINTMENT | CLINICAL_VISIT | 1 : 0..1 [inferred] | |
| 12 | records | CLINICAL_VISIT | ATTACK_EVENT | 1 : N | |
| 13 | includes | ATTACK_EVENT | ATTACK_SYMPTOM | 1 : N | |
| 14 | orders | CLINICAL_VISIT | TEST_REQUEST | 1 : N | |
| 15 | produces | TEST_REQUEST | TEST_RESULT | 1 : N [inferred] | |
| 16 | yields | TEST_RESULT | LAB_MEASUREMENT | 1 : N [inferred] | |
| 17 | yields | CLINICAL_VISIT | LAB_MEASUREMENT | 1 : N [inferred] | LAB_MEASUREMENT also holds visit_id |
| 18 | prescribes | CLINICAL_VISIT | TREATMENT_EPISODE | 1 : N | |
| 19 | has | CLINICAL_VISIT | MRI_STUDY | 1 : N | |
| 20 | human read | MRI_STUDY | MRI_LESION_FINDING | 1 : N | |
| 21 | read_by | DOCTOR | MRI_LESION_FINDING | 1 : N [inferred] | via read_by FK |
| 22 | ai analysis | MRI_STUDY | MRI_AI_ANALYSIS | 1 : N | |
| 23 | output | MRI_AI_ANALYSIS | MRI_AI_PREDICTION | 1 : N | |
| 24 | input at visit | CLINICAL_VISIT | PREDICTION_RUN | 1 : N | |
| 25 | data_from | MRI_AI_ANALYSIS | PREDICTION_RUN | 1 : N [inferred] | the diagram has no mri_analysis FK inside PREDICTION_RUN |
| 26 | generates | PREDICTION_RUN | RECOMMENDATION | 1 : N | |
| 27 | depends on | MEDICAL_REPORT | PREDICTION_RUN | N : 1 [inferred] | via prediction_id |
| 28 | created for | MEDICAL_REPORT | PATIENT | N : 1 [inferred] | via patient_id |
| 29 | finds | MRI_AI_ANALYSIS | MRI_AI_LESION | 1 : N | [added 2026-12] |

Additional foreign keys that exist in the attributes but may not have a separately drawn relationship line: `UPLOADED_RECORD.uploaded_by`, `TEST_RESULT.uploaded_by`, `TEST_REQUEST.doctor_id`, `CLINICAL_VISIT.doctor_id`, `PREDICTION_RUN.record_id`.

## 5. Data flow (how the entities are used)

1. `USER` (role) → `DOCTOR` / `SECRETARY` / `PATIENT`.
2. `SECRETARY` creates `APPOINTMENT` for a `PATIENT` with a `DOCTOR`.
3. The appointment `leads_to` a `CLINICAL_VISIT` inside the patient's `MEDICAL_RECORD`.
4. During a visit: `ATTACK_EVENT` (+ `ATTACK_SYMPTOM`), `TEST_REQUEST` → `TEST_RESULT` → `LAB_MEASUREMENT`, `TREATMENT_EPISODE`, `MRI_STUDY`.
5. MRI has two parallel branches: human `MRI_LESION_FINDING` (the doctor's reading) and AI `MRI_AI_ANALYSIS` (a segmentation run with its mask) → one `MRI_AI_LESION` row per lesion, and region summaries in `MRI_AI_PREDICTION`.
6. `PREDICTION_RUN` (input_snapshot JSON of clinical features + MRI AI output) produces `risk12m`/`risk24m` and levels → `RECOMMENDATION` → `MEDICAL_REPORT`.

## 6. Enumerated attributes (values not defined in the diagram)

`USER.role`, `PATIENT.gender`, `NOTIFICATION.type`, `APPOINTMENT.status`, `CLINICAL_VISIT.visit_type`, `ATTACK_EVENT.phenotype`, `ATTACK_EVENT.event_type`, `TREATMENT_EPISODE.treatment_type`, `TREATMENT_EPISODE.phase`, `TREATMENT_EPISODE.route`, `MRI_STUDY.region`, `MRI_LESION_FINDING.sequence`, `MRI_AI_ANALYSIS.sequence`.

Do not invent values unless the task explicitly asks for example data; mark invented values as examples.

## 7. Known characteristics (for awareness only — do not modify the schema)

- No `password` field in USER (authentication is outside the diagram).
- APPOINTMENT has no date/time field (no `slot`); timing comes from the visit.
- `LAB_MEASUREMENT` has no `unit`, `reference_range`, or `specimen_type`.
- `MRI_LESION_FINDING` has no `lesion_location` or `new_lesion_flag`.
- `MRI_AI_ANALYSIS` stores one optional `embedding_vector` and one `mask_path` per study/sequence; per-lesion values live in `MRI_AI_LESION`.
- No dedicated ADHERENCE or OUTCOME/label table; adherence is `compliance_assessment`, and outcomes can be derived from `ATTACK_EVENT`.
- Data types, constraints, and enum values are not specified.

## 8. Rules for AI tools using this file

1. Use exactly these entity names, attribute names, and relationships (including spelling such as `dic_path`, `risk12m`, `risk24m`).
2. Do not add, remove, rename, merge, or split tables or columns.
3. When generating SQL, ORM models, APIs, UI, or tests, derive them from this file; choose neutral data types and note them as assumptions.
4. Treat `[inferred]` items as best reconstruction; follow them unless the user says otherwise.
5. Anything not listed here does not exist in the schema.

## 9. DBML (machine-readable; types are hints only)

```dbml
Table USER { id int [pk]  email varchar  role enum  firstname varchar  lastname varchar  phone_number varchar  is_active bool }
Table DOCTOR { user_id int [pk, ref: - USER.id]  specialization varchar }
Table SECRETARY { user_id int [pk, ref: - USER.id] }
Table PATIENT { user_id int [pk, ref: - USER.id]  gender enum  date_of_birth date  onset_date date  marital_status varchar  address varchar  ethnicity varchar }
Table NOTIFICATION { id int [pk]  user_id int [ref: > USER.id]  type enum  message text  send_at datetime  read_at datetime }
Table APPOINTMENT { id int [pk]  patient_id int [ref: > PATIENT.user_id]  doctor_id int [ref: > DOCTOR.user_id]  secretary_id int [ref: > SECRETARY.user_id]  status enum  notes text }
Table MEDICAL_RECORD { id int [pk]  patient_id int [ref: - PATIENT.user_id]  created_at datetime  diagnosis_date date  last_update datetime }
Table UPLOADED_RECORD { id int [pk]  record_id int [ref: > MEDICAL_RECORD.id]  uploaded_by int [ref: > USER.id]  source varchar  file_path varchar  uploaded_at datetime }
Table CLINICAL_VISIT { id int [pk]  record_id int [ref: > MEDICAL_RECORD.id]  doctor_id int [ref: > DOCTOR.user_id]  appointment_id int [ref: - APPOINTMENT.id]  visit_date date  visit_type enum  edss float  notes text }
Table ATTACK_EVENT { id int [pk]  visit_id int [ref: > CLINICAL_VISIT.id]  attack_number int  attack_date date  phenotype enum  event_type enum  prodromal_event varchar }
Table ATTACK_SYMPTOM { id int [pk]  attack_id int [ref: > ATTACK_EVENT.id]  symptom_code varchar  severity varchar  duration_days int }
Table TEST_REQUEST { id int [pk]  visit_id int [ref: > CLINICAL_VISIT.id]  doctor_id int [ref: > DOCTOR.user_id]  test_type varchar  requested_at datetime  delivery_time datetime  notes text }
Table TEST_RESULT { id int [pk]  request_id int [ref: > TEST_REQUEST.id]  uploaded_by int [ref: > USER.id]  file_path varchar  uploaded_at datetime }
Table LAB_MEASUREMENT { id int [pk]  visit_id int [ref: > CLINICAL_VISIT.id]  test_result_id int [ref: > TEST_RESULT.id]  lab_code varchar  value float  abnormal_flag bool  measurement_date date }
Table TREATMENT_EPISODE { id int [pk]  visit_id int [ref: > CLINICAL_VISIT.id]  treatment_type enum  treatment_code varchar  treatment_name varchar  phase enum  route enum  dose varchar  frequency varchar  sessions_count int  start_date date  end_date date  treatment_duration_days int  compliance_assessment varchar }
Table MRI_STUDY { id int [pk]  visit_id int [ref: > CLINICAL_VISIT.id]  study_date date  region enum  scanner_type varchar  field_strength varchar  dic_path varchar }
Table MRI_LESION_FINDING { id int [pk]  study_id int [ref: > MRI_STUDY.id]  sequence enum  lesion_count int  lesion_volume float  read_by int [ref: > DOCTOR.user_id] }
Table MRI_AI_ANALYSIS { id int [pk]  study_id int [ref: > MRI_STUDY.id]  sequence enum  model_version varchar  embedding_vector blob  mask_path varchar  created_at datetime }
Table MRI_AI_LESION { id int [pk]  analysis_id int [ref: > MRI_AI_ANALYSIS.id]  lesion_number int  location varchar  volume float  length_levels int  model_score float }
Table MRI_AI_PREDICTION { id int [pk]  analysis_id int [ref: > MRI_AI_ANALYSIS.id]  target varchar  score float  confidence float }
Table PREDICTION_RUN { id int [pk]  record_id int [ref: > MEDICAL_RECORD.id]  visit_id int [ref: > CLINICAL_VISIT.id]  model_version varchar  input_snapshot json  risk12m float  risk24m float  risk_level12m varchar  risk_level24m varchar  run_at datetime }
Table RECOMMENDATION { id int [pk]  prediction_id int [ref: > PREDICTION_RUN.id]  content text  notes text  created_at datetime }
Table MEDICAL_REPORT { id int [pk]  patient_id int [ref: > PATIENT.user_id]  prediction_id int [ref: > PREDICTION_RUN.id]  report_type varchar  report_date date  file_path varchar }
```
