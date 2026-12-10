import type {
  User,
  Patient,
  Doctor,
  Secretary,
  MedicalRecord,
  ClinicalVisit,
  ClinicalEvent,
  AttackEvent,
  AttackSymptom,
  LaboratoryResult,
  Treatment,
  TreatmentEpisode,
  MedicalDocument,
  MRIStudy,
  Appointment,
  MedicalTest,
  TestResult,
  LabMeasurement,
  Notification,
  Prediction,
  MedicalReport,
  UploadedRecord,
  PredictionReadiness,
  LoginCredentials,
  ApiResponse,
  PaginatedResponse,
  MRILesionFinding,
  MRIAIAnalysis,
  MRIAIPrediction,
  MRISequence,
  MRIRegion,
  TestRequest,
} from '../../types';


const MOCK_DELAY = 300;

async function mockFetch<T>(data: T, delay = MOCK_DELAY): Promise<T> {
  await new Promise(resolve => setTimeout(resolve, delay));
  return data;
}

async function mockFetchPaginated<T>(data: T[], page = 1, pageSize = 20): Promise<PaginatedResponse<T>> {
  await new Promise(resolve => setTimeout(resolve, MOCK_DELAY));
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  return {
    data: data.slice(start, end),
    total: data.length,
    page,
    pageSize,
    totalPages: Math.ceil(data.length / pageSize),
  };
}

export const api = {
  auth: {
    login: async (credentials: LoginCredentials): Promise<ApiResponse<User>> => {
      const { mockUsers } = await import('../mock/data');
      const user = mockUsers.find(u => u.email === credentials.email);
      if (user) {
        return { data: user, error: null, success: true };
      }
      return { data: null, error: 'Invalid credentials', success: false };
    },
    
    logout: async (): Promise<ApiResponse<void>> => {
      return mockFetch({ data: null, error: null, success: true });
    },
    
    me: async (): Promise<ApiResponse<User | null>> => {
      const stored = localStorage.getItem('mogvisit_user');
      if (stored) {
        return mockFetch({ data: JSON.parse(stored), error: null, success: true });
      }
      return mockFetch({ data: null, error: 'Not authenticated', success: false });
    },
  },

  patients: {
    list: async (page = 1, pageSize = 20, search?: string): Promise<ApiResponse<PaginatedResponse<Patient>>> => {
      const { mockUsers } = await import('../mock/data');
      let patients = mockUsers.filter(u => u.role === 'patient') as Patient[];
      if (search) {
        const s = search.toLowerCase();
        patients = patients.filter(p => 
          p.fullName.toLowerCase().includes(s) || 
          p.email.toLowerCase().includes(s)
        );
      }
      const result = await mockFetchPaginated(patients, page, pageSize);
      return { data: result, error: null, success: true };
    },
    
    get: async (id: number): Promise<ApiResponse<Patient | null>> => {
      const { mockUsers } = await import('../mock/data');
      const patient = mockUsers.find(u => u.userID === id && u.role === 'patient') as Patient | undefined;
      return mockFetch({ data: patient || null, error: patient ? null : 'Not found', success: !!patient });
    },
    
    create: async (patient: Omit<Patient, 'userID' | 'recordID'>): Promise<ApiResponse<Patient>> => {
      return mockFetch({ data: { ...patient, userID: Date.now(), recordID: Date.now() } as Patient, error: null, success: true });
    },
    
    update: async (id: number, data: Partial<Patient>): Promise<ApiResponse<Patient | null>> => {
      return mockFetch({ data: { ...data, userID: id } as Patient, error: null, success: true });
    },
  },

  doctors: {
    list: async (): Promise<ApiResponse<Doctor[]>> => {
      const { mockUsers } = await import('../mock/data');
      const doctors = mockUsers.filter(u => u.role === 'doctor') as Doctor[];
      return mockFetch({ data: doctors, error: null, success: true });
    },
    
    update: async (id: number, data: Partial<Doctor>): Promise<ApiResponse<Doctor | null>> => {
      return mockFetch({ data: { ...data, userID: id } as Doctor, error: null, success: true });
    },
  },

  secretaries: {
    list: async (): Promise<ApiResponse<Secretary[]>> => {
      const { mockUsers } = await import('../mock/data');
      const secretaries = mockUsers.filter(u => u.role === 'secretary') as Secretary[];
      return mockFetch({ data: secretaries, error: null, success: true });
    },
    
    update: async (id: number, data: Partial<Secretary>): Promise<ApiResponse<Secretary | null>> => {
      return mockFetch({ data: { ...data, userID: id } as Secretary, error: null, success: true });
    },
  },

  records: {
    get: async (patientID: number): Promise<ApiResponse<MedicalRecord | null>> => {
      const { mockMedicalRecords } = await import('../mock/data');
      const record = mockMedicalRecords.find(r => r.patientID === patientID);
      return mockFetch({ data: record || null, error: record ? null : 'Not found', success: !!record });
    },
    
    update: async (recordID: number, data: Partial<MedicalRecord>): Promise<ApiResponse<MedicalRecord | null>> => {
      return mockFetch({ data: { ...data, recordID } as MedicalRecord, error: null, success: true });
    },
    
    validate: async (_recordID: number): Promise<ApiResponse<{ valid: boolean; issues: string[] }>> => {
      return mockFetch({ data: { valid: true, issues: [] }, error: null, success: true });
    },
  },

  visits: {
    listByRecord: async (recordID: number): Promise<ApiResponse<ClinicalVisit[]>> => {
      const { mockClinicalVisits } = await import('../mock/data');
      const visits = mockClinicalVisits.filter(v => v.recordID === recordID);
      return mockFetch({ data: visits, error: null, success: true });
    },
    
    get: async (visitID: number): Promise<ApiResponse<ClinicalVisit | null>> => {
      const { mockClinicalVisits } = await import('../mock/data');
      const visit = mockClinicalVisits.find(v => v.id === visitID);
      return mockFetch({ data: visit || null, error: visit ? null : 'Not found', success: !!visit });
    },
    
    create: async (visit: Omit<ClinicalVisit, 'id'>): Promise<ApiResponse<ClinicalVisit>> => {
      return mockFetch({ data: { ...visit, id: Date.now() } as ClinicalVisit, error: null, success: true });
    },
    
    update: async (visitID: number, data: Partial<ClinicalVisit>): Promise<ApiResponse<ClinicalVisit | null>> => {
      return mockFetch({ data: { ...data, id: visitID } as ClinicalVisit, error: null, success: true });
    },
  },

  clinicalEvents: {
    listByVisit: async (visitID: number): Promise<ApiResponse<ClinicalEvent[]>> => {
      const { mockClinicalEvents } = await import('../mock/data');
      const events = mockClinicalEvents.filter(e => e.visitID === visitID);
      return mockFetch({ data: events, error: null, success: true });
    },
  },

  attackEvents: {
    listByVisit: async (visitID: number): Promise<ApiResponse<AttackEvent[]>> => {
      const { mockAttackEvents } = await import('../mock/data');
      const events = mockAttackEvents.filter(e => e.visitID === visitID);
      return mockFetch({ data: events, error: null, success: true });
    },
    
    listByRecord: async (recordID: number): Promise<ApiResponse<AttackEvent[]>> => {
      const { mockAttackEvents, mockClinicalVisits } = await import('../mock/data');
      const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
      const events = mockAttackEvents.filter(e => visitIDs.includes(e.visitID));
      return mockFetch({ data: events, error: null, success: true });
    },
    
    create: async (event: Omit<AttackEvent, 'id'>): Promise<ApiResponse<AttackEvent>> => {
      return mockFetch({ data: { ...event, id: Date.now() } as AttackEvent, error: null, success: true });
    },
    
    update: async (id: number, data: Partial<AttackEvent>): Promise<ApiResponse<AttackEvent | null>> => {
      return mockFetch({ data: { ...data, id } as AttackEvent, error: null, success: true });
    },
  },

  attackSymptoms: {
    create: async (symptom: Omit<AttackSymptom, 'id'>): Promise<ApiResponse<AttackSymptom>> => {
      return mockFetch({ data: { ...symptom, id: Date.now() + Math.random() } as AttackSymptom, error: null, success: true }, 100);
    },

    listByAttack: async (attackID: number): Promise<ApiResponse<AttackSymptom[]>> => {
      const { mockAttackSymptoms } = await import('../mock/data');
      const symptoms = mockAttackSymptoms.filter(s => s.attackID === attackID);
      return mockFetch({ data: symptoms, error: null, success: true });
    },
  },

  labs: {
    listByVisit: async (visitID: number): Promise<ApiResponse<LaboratoryResult[]>> => {
      const { mockLaboratoryResults } = await import('../mock/data');
      const labs = mockLaboratoryResults.filter(l => l.visitID === visitID);
      return mockFetch({ data: labs, error: null, success: true });
    },
    
    listByRecord: async (recordID: number): Promise<ApiResponse<LaboratoryResult[]>> => {
      const { mockLaboratoryResults, mockClinicalVisits } = await import('../mock/data');
      const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
      const labs = mockLaboratoryResults.filter(l => visitIDs.includes(l.visitID));
      return mockFetch({ data: labs, error: null, success: true });
    },
  },

  labMeasurements: {
    create: async (m: Omit<LabMeasurement, 'id'>): Promise<ApiResponse<LabMeasurement>> => {
      return mockFetch({ data: { ...m, id: Date.now() + Math.random() } as LabMeasurement, error: null, success: true }, 100);
    },

    listByVisit: async (visitID: number): Promise<ApiResponse<LabMeasurement[]>> => {
      const { mockLabMeasurements } = await import('../mock/data');
      const measurements = mockLabMeasurements.filter(m => m.visitID === visitID);
      return mockFetch({ data: measurements, error: null, success: true });
    },
  },

  treatments: {
    listByVisit: async (visitID: number): Promise<ApiResponse<Treatment[]>> => {
      const { mockTreatments } = await import('../mock/data');
      const treatments = mockTreatments.filter(t => t.visitID === visitID);
      return mockFetch({ data: treatments, error: null, success: true });
    },
    
    listByRecord: async (recordID: number): Promise<ApiResponse<Treatment[]>> => {
      const { mockTreatments, mockClinicalVisits } = await import('../mock/data');
      const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
      const treatments = mockTreatments.filter(t => visitIDs.includes(t.visitID));
      return mockFetch({ data: treatments, error: null, success: true });
    },
    
    create: async (treatment: Omit<Treatment, 'treatmentID'>): Promise<ApiResponse<Treatment>> => {
      return mockFetch({ data: { ...treatment, treatmentID: Date.now() } as Treatment, error: null, success: true });
    },
    
    update: async (id: number, data: Partial<Treatment>): Promise<ApiResponse<Treatment | null>> => {
      return mockFetch({ data: { ...data, treatmentID: id } as Treatment, error: null, success: true });
    },
  },

  treatmentEpisodes: {
    create: async (t: Omit<TreatmentEpisode, 'id'>): Promise<ApiResponse<TreatmentEpisode>> => {
      return mockFetch({ data: { ...t, id: Date.now() + Math.random() } as TreatmentEpisode, error: null, success: true }, 100);
    },

    listByVisit: async (visitID: number): Promise<ApiResponse<TreatmentEpisode[]>> => {
      const { mockTreatmentEpisodes } = await import('../mock/data');
      const episodes = mockTreatmentEpisodes.filter(t => t.visitID === visitID);
      return mockFetch({ data: episodes, error: null, success: true });
    },
  },

  testRequests: {
    create: async (t: Omit<TestRequest, 'id'>): Promise<ApiResponse<TestRequest>> => {
      return mockFetch({ data: { ...t, id: Date.now() + Math.random() } as TestRequest, error: null, success: true }, 100);
    },
  },

  documents: {
    listByRecord: async (recordID: number): Promise<ApiResponse<MedicalDocument[]>> => {
      const { mockMedicalDocuments } = await import('../mock/data');
      const docs = mockMedicalDocuments.filter(d => d.recordID === recordID);
      return mockFetch({ data: docs, error: null, success: true });
    },
    
    upload: async (recordID: number, file: File, source: string, type: 'MRI' | 'Report'): Promise<ApiResponse<MedicalDocument>> => {
      return mockFetch({ 
        data: { 
          documentID: Date.now(), 
          fileName: file.name, 
          uploadDate: new Date().toISOString().split('T')[0], 
          source, 
          type, 
          recordID, 
          uploadedBy: 1, 
          filePath: `/documents/${file.name}` 
        } as MedicalDocument, 
        error: null, 
        success: true 
      }, 1000);
    },
    
    delete: async (_documentID: number): Promise<ApiResponse<void>> => {
      return mockFetch({ data: null, error: null, success: true });
    },
  },

  mri: {
    listByRecord: async (recordID: number): Promise<ApiResponse<MRIStudy[]>> => {
      const { mockMRIStudies, mockClinicalVisits } = await import('../mock/data');
      const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
      const studies = mockMRIStudies.filter(s => visitIDs.includes(s.visitID));
      return mockFetch({ data: studies, error: null, success: true });
    },
    
    listByVisit: async (visitID: number): Promise<ApiResponse<MRIStudy[]>> => {
      const { mockMRIStudies } = await import('../mock/data');
      const studies = mockMRIStudies.filter(s => s.visitID === visitID);
      return mockFetch({ data: studies, error: null, success: true });
    },
    
    upload: async (
      visitID: number,
      file: File,
      meta?: { studyDate?: string; region?: MRIRegion; scannerType?: string; fieldStrength?: string },
    ): Promise<ApiResponse<MRIStudy>> => {
      return mockFetch({ 
        data: { 
          id: Date.now(), 
          visitID, 
          studyDate: meta?.studyDate || new Date().toISOString().split('T')[0], 
          region: meta?.region || 'brain', 
          scannerType: meta?.scannerType || 'Unknown', 
          fieldStrength: meta?.fieldStrength || '3T', 
          dicPath: `/dicom/${file.name}` 
        } as MRIStudy, 
        error: null, 
        success: true 
      }, 2000);
    },

    /** MRI_LESION_FINDING rows of a study (the doctor's read). */
    lesionFindings: async (study: MRIStudy): Promise<ApiResponse<MRILesionFinding[]>> => {
      const { mockLesionFindingsFor } = await import('../mock/data');
      return mockFetch({ data: mockLesionFindingsFor(study), error: null, success: true });
    },

    saveLesionFindings: async (findings: MRILesionFinding[]): Promise<ApiResponse<MRILesionFinding[]>> => {
      return mockFetch({ data: findings, error: null, success: true });
    },

    /** Runs the imaging model on one sequence: MRI_AI_ANALYSIS + its MRI_AI_PREDICTION rows. */
    analyze: async (studyID: number, sequence: MRISequence): Promise<ApiResponse<{ analysis: MRIAIAnalysis; predictions: MRIAIPrediction[] }>> => {
      const { mockMRIAnalysis } = await import('../mock/data');
      return mockFetch({ data: mockMRIAnalysis(studyID, sequence), error: null, success: true }, 2500);
    },
  },

  appointments: {
    get: async (id: number): Promise<ApiResponse<Appointment | null>> => {
      const { mockAppointments } = await import('../mock/data');
      const apt = mockAppointments.find(a => a.appointmentID === id);
      return mockFetch({ data: apt || null, error: apt ? null : 'Not found', success: !!apt });
    },

    list: async (patientID?: number, doctorID?: number): Promise<ApiResponse<Appointment[]>> => {
      const { mockAppointments } = await import('../mock/data');
      let appointments = mockAppointments;
      if (patientID) appointments = appointments.filter(a => a.patientID === patientID);
      if (doctorID) appointments = appointments.filter(a => a.doctorID === doctorID);
      return mockFetch({ data: appointments, error: null, success: true });
    },
    
    create: async (appointment: Omit<Appointment, 'appointmentID'>): Promise<ApiResponse<Appointment>> => {
      return mockFetch({ data: { ...appointment, appointmentID: Date.now() } as Appointment, error: null, success: true });
    },
    
    update: async (id: number, data: Partial<Appointment>): Promise<ApiResponse<Appointment | null>> => {
      return mockFetch({ data: { ...data, appointmentID: id } as Appointment, error: null, success: true });
    },
    
    delete: async (_id: number): Promise<ApiResponse<void>> => {
      return mockFetch({ data: null, error: null, success: true });
    },
  },

  tests: {
    listByPatient: async (patientID: number): Promise<ApiResponse<MedicalTest[]>> => {
      const { mockMedicalTests, mockClinicalVisits } = await import('../mock/data');
      const visitIDs = mockClinicalVisits.filter(v => v.recordID === patientID).map(v => v.id);
      const tests = mockMedicalTests.filter(t => visitIDs.includes(t.visitID));
      return mockFetch({ data: tests, error: null, success: true });
    },
    
    listByVisit: async (visitID: number): Promise<ApiResponse<MedicalTest[]>> => {
      const { mockMedicalTests } = await import('../mock/data');
      const tests = mockMedicalTests.filter(t => t.visitID === visitID);
      return mockFetch({ data: tests, error: null, success: true });
    },
    
    request: async (test: Omit<MedicalTest, 'testID'>): Promise<ApiResponse<MedicalTest>> => {
      return mockFetch({ data: { ...test, testID: Date.now() } as MedicalTest, error: null, success: true });
    },
    
    getResults: async (testID: number): Promise<ApiResponse<TestResult[]>> => {
      const { mockTestResults } = await import('../mock/data');
      const results = mockTestResults.filter(r => r.testID === testID);
      return mockFetch({ data: results, error: null, success: true });
    },
    
    addResult: async (testID: number, result: Omit<TestResult, 'resultID' | 'testID'>): Promise<ApiResponse<TestResult>> => {
      return mockFetch({ data: { ...result, resultID: Date.now(), testID } as TestResult, error: null, success: true });
    },
  },

  notifications: {
    listByUser: async (userID: number): Promise<ApiResponse<Notification[]>> => {
      const { mockNotifications } = await import('../mock/data');
      const notifications = mockNotifications.filter(n => n.userID === userID);
      return mockFetch({ data: notifications, error: null, success: true });
    },
    
    markRead: async (_notificationID: number): Promise<ApiResponse<void>> => {
      return mockFetch({ data: null, error: null, success: true });
    },
  },

  predictions: {
    getReadiness: async (patientID: number): Promise<ApiResponse<PredictionReadiness>> => {
      const { mockPredictionReadiness } = await import('../mock/data');
      const readiness = mockPredictionReadiness[patientID] || { ready: false, missing: ['Insufficient clinical data'] };
      return mockFetch({ data: readiness, error: null, success: true });
    },
    
    run: async (patientID: number, visitID: number): Promise<ApiResponse<Prediction>> => {
      const { generateMockPrediction } = await import('../mock/data');
      const prediction = generateMockPrediction(patientID, visitID);
      return mockFetch({ data: prediction, error: null, success: true }, 3000);
    },
    
    listByPatient: async (patientID: number, approvedOnly = false): Promise<ApiResponse<Prediction[]>> => {
      const { mockPredictions } = await import('../mock/data');
      let predictions = mockPredictions.filter(p => p.recordID === patientID);
      if (approvedOnly) {
        predictions = predictions.filter(p => p.status === 'approved');
      }
      return mockFetch({ data: predictions, error: null, success: true });
    },
    
    get: async (predictionID: number): Promise<ApiResponse<Prediction | null>> => {
      const { mockPredictions } = await import('../mock/data');
      const prediction = mockPredictions.find(p => p.predictionID === predictionID);
      return mockFetch({ data: prediction || null, error: prediction ? null : 'Not found', success: !!prediction });
    },
    
    save: async (predictionID: number): Promise<ApiResponse<Prediction | null>> => {
      const { mockPredictions } = await import('../mock/data');
      const prediction = mockPredictions.find(p => p.predictionID === predictionID);
      if (prediction) {
        return mockFetch({ data: { ...prediction, status: 'saved' as const }, error: null, success: true });
      }
      return mockFetch({ data: null, error: 'Not found', success: false });
    },
    
    approve: async (predictionID: number): Promise<ApiResponse<Prediction | null>> => {
      const { mockPredictions } = await import('../mock/data');
      const prediction = mockPredictions.find(p => p.predictionID === predictionID);
      if (prediction) {
        return mockFetch({ data: { ...prediction, status: 'approved' as const }, error: null, success: true });
      }
      return mockFetch({ data: null, error: 'Not found', success: false });
    },
    
    compare: async (predictionIDs: number[]): Promise<ApiResponse<Prediction[]>> => {
      const { mockPredictions } = await import('../mock/data');
      const predictions = mockPredictions.filter(p => predictionIDs.includes(p.predictionID));
      return mockFetch({ data: predictions, error: null, success: true });
    },
  },

  reports: {
    get: async (reportID: number): Promise<ApiResponse<MedicalReport | null>> => {
      const { mockMedicalReports } = await import('../mock/data');
      const report = mockMedicalReports.find(r => r.reportID === reportID);
      return mockFetch({ data: report || null, error: report ? null : 'Not found', success: !!report });
    },
    
    listByPatient: async (patientID: number): Promise<ApiResponse<MedicalReport[]>> => {
      const { mockMedicalReports } = await import('../mock/data');
      const reports = mockMedicalReports.filter(r => r.patientID === patientID);
      return mockFetch({ data: reports, error: null, success: true });
    },
    
    generate: async (predictionID: number): Promise<ApiResponse<MedicalReport>> => {
      return mockFetch({ 
        data: { 
          reportID: Date.now(), 
          reportDate: new Date().toISOString().split('T')[0], 
          reportType: 'Prediction Report', 
          predictionID, 
          patientID: 1, 
          filePath: `/reports/prediction_${predictionID}.pdf` 
        } as MedicalReport, 
        error: null, 
        success: true 
      }, 2000);
    },
  },

  uploadedRecords: {
    listByRecord: async (recordID: number): Promise<ApiResponse<UploadedRecord[]>> => {
      const { mockUploadedRecords } = await import('../mock/data');
      const records = mockUploadedRecords.filter(r => r.recordID === recordID);
      return mockFetch({ data: records, error: null, success: true });
    },
  },
};