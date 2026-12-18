export type Role = 'patient' | 'secretary' | 'doctor';
export type RiskLevel = 'Low' | 'Moderate' | 'High';
export type PredictionStatus = 'draft' | 'saved' | 'approved';
export type AppointmentStatus = 'booked' | 'modified' | 'cancelled' | 'completed';
export type TestStatus = 'requested' | 'result_available' | 'completed';
export type NotificationType = 'appointment' | 'test_request' | 'result_available' | 'prediction_approved' | 'general';
export type VisitType = 'initial' | 'follow_up' | 'emergency' | 'routine';
export type AttackEventType = 'attack' | 'relapse';
export type AttackPhenotype = 'adem' | 'optic_neuritis' | 'myelitis' | 'encephalitis' | 'other';
export type TreatmentPhase = 'induction' | 'maintenance' | 'taper' | 'discontinued';
export type TreatmentRoute = 'oral' | 'iv' | 'subcutaneous' | 'intramuscular';
export type MRIRegion = 'brain' | 'spine' | 'orbits' | 'whole_body';
export type MRISequence = 't1' | 't2' | 'flair' | 'dwi' | 'gd_t1' | 'other';
export type ClinicalEventType = 'attack' | 'relapse';

export interface User {
  userID: number;
  fullName: string;
  email: string;
  role: Role;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string[];
  isActive?: boolean;
}

export interface Patient extends User {
  dateOfBirth: string;
  gender: string;
  address: string;
  ethnicity: string;
  recordID: number;
  onsetDate?: string;
  maritalStatus?: string;
}

export interface Doctor extends User {
  specialization: string;
}

export interface Secretary extends User {}

export interface MedicalRecord {
  recordID: number;
  diagnosisDate: string;
  dateUpdated: string;
  validated: boolean;
  patientID: number;
}

export interface ClinicalEvent {
  eventID: number;
  eventType: ClinicalEventType;
  eventDate: string;
  description: string;
  symptoms: string;
  clinicalPhenotype: AttackPhenotype;
  visitID: number;
}

export interface LaboratoryResult {
  labID: number;
  testName: string;
  resultValue: string;
  dateTaken: string;
  visitID: number;
}

export interface Treatment {
  treatmentID: number;
  treatmentName: string;
  startDate: string;
  endDate?: string;
  treatmentType?: string;
  phase?: TreatmentPhase;
  route?: TreatmentRoute;
  dose?: string;
  frequency?: string;
  sessionsCount?: number;
  visitID: number;
}

export interface MedicalDocument {
  documentID: number;
  fileName: string;
  uploadDate: string;
  source: string;
  type?: 'MRI' | 'Report';
  recordID: number;
  uploadedBy: number;
  filePath: string;
}

export interface Appointment {
  appointmentID: number;
  appointmentDate: string;
  status: AppointmentStatus;
  notes?: string;
  patientID: number;
  doctorID: number;
  secretaryID?: number;
}

export interface MedicalTest {
  testID: number;
  testName: string;
  requestDate: string;
  status: TestStatus;
  visitID: number;
  doctorID: number;
}

export interface TestResult {
  resultID: number;
  resultDate: string;
  resultValue: string;
  testID: number;
  uploadedBy: number;
  filePath: string;
  uploadedAt: string;
}

export interface Notification {
  notificationID: number;
  message: string;
  date: string;
  status: 'read' | 'unread';
  type: NotificationType;
  userID: number;
}

export interface PredictionData {
  dataID: number;
  dataSnapshotDate: string;
  preprocessingSteps?: string;
  data?: unknown;
}

export interface PredictionExplanationFactor {
  name: string;
  kind: 'clinical' | 'imaging';
  importance: number;
  direction?: 'increases' | 'decreases';
}

export interface PredictionExplanation {
  explanationID: number;
  factors: PredictionExplanationFactor[];
}

export interface Recommendation {
  recommendationID: number;
  text: string;
}

export interface Prediction {
  predictionID: number;
  predictionDate: string;
  probability12Months: number;
  probability24Months: number;
  riskLevel12Months: RiskLevel;
  riskLevel24Months: RiskLevel;
  responsibleDoctor: string;
  estimatedTimeToRelapse?: string;
  explanation?: PredictionExplanation;
  recommendations: Recommendation[];
  dataUsed: PredictionData;
  mriUsed: boolean;
  status: PredictionStatus;
  recordID: number;
  visitID: number;
  modelVersion?: string;
}

export interface MedicalReport {
  reportID: number;
  reportDate: string;
  reportType: string;
  predictionID: number;
  patientID: number;
  filePath: string;
}

export interface MRIStudy {
  id: number;
  visitID: number;
  studyDate: string;
  region: MRIRegion;
  scannerType: string;
  fieldStrength: string;
  dicPath: string;
}

export interface MRILesionFinding {
  id: number;
  studyID: number;
  sequence: MRISequence;
  lesionCount: number;
  lesionVolume: number;
  readBy: number;
}

export interface MRIAIAnalysis {
  id: number;
  studyID: number;
  sequence: MRISequence;
  modelVersion: string;
  /** Optional CNN embedding (MedicalNet); empty when only segmentation runs. */
  embeddingVector: ArrayBuffer;
  /** MRI_AI_ANALYSIS.mask_path [added 2026-12]: lesion or nerve mask in file storage. */
  maskPath: string | null;
  createdAt: string;
}

/** MRI_AI_LESION [added 2026-12]: one lesion found by the segmentation model. */
export interface MRIAILesion {
  id: number;
  analysisID: number;
  lesionNumber: number;
  location: string;
  volume: number;
  /** Vertebral levels covered; spinal cord only, null for brain lesions. */
  lengthLevels: number | null;
  /** Mean voxel probability inside the lesion; not calibrated. */
  modelScore: number;
}

export interface MRIAIPrediction {
  id: number;
  analysisID: number;
  target: string;
  score: number;
  confidence: number;
}

export interface TestRequest {
  id: number;
  visitID: number;
  doctorID: number;
  testType: string;
  requestedAt: string;
  deliveryTime?: string;
  notes?: string;
}

export interface LabMeasurement {
  id: number;
  visitID: number;
  testResultID?: number;
  labCode: string;
  value: number;
  abnormalFlag: boolean;
  measurementDate: string;
}

export interface TreatmentEpisode {
  id: number;
  visitID: number;
  treatmentType: string;
  treatmentCode: string;
  treatmentName: string;
  phase: TreatmentPhase;
  route: TreatmentRoute;
  dose: string;
  frequency: string;
  sessionsCount: number;
  startDate: string;
  endDate?: string;
  treatmentDurationDays: number;
  complianceAssessment: string;
}

export interface ClinicalVisit {
  id: number;
  recordID: number;
  doctorID: number;
  appointmentID?: number;
  visitDate: string;
  visitType: VisitType;
  edss: number;
  notes: string;
}

export interface AttackEvent {
  id: number;
  visitID: number;
  attackNumber: number;
  attackDate: string;
  phenotype: AttackPhenotype;
  eventType: AttackEventType;
  prodromalEvent?: string[];
}

export interface AttackSymptom {
  id: number;
  attackID: number;
  symptomCode: string;
  severity: string;
  durationDays: number;
}

export interface UploadedRecord {
  id: number;
  recordID: number;
  uploadedBy: number;
  source: string;
  filePath: string;
  uploadedAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface PredictionReadiness {
  ready: boolean;
  missing: string[];
}