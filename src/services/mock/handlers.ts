import { http, HttpResponse } from 'msw';
import {
  mockUsers,
  mockMedicalRecords,
  mockClinicalVisits,
  mockClinicalEvents,
  mockAttackEvents,
  mockAttackSymptoms,
  mockLaboratoryResults,
  mockTreatments,
  mockTreatmentEpisodes,
  mockMedicalDocuments,
  mockMRIStudies,
  mockAppointments,
  mockMedicalTests,
  mockTestResults,
  mockLabMeasurements,
  mockNotifications,
  mockPredictions,
  mockMedicalReports,
  mockUploadedRecords,
  mockPredictionReadiness,
  generateMockPrediction,
} from './data';

const API_BASE = '/api';

function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export const handlers = [
  http.post(`${API_BASE}/auth/login`, async ({ request }) => {
    await delay(300);
    const body = await request.json() as { email: string; password: string };
    const user = mockUsers.find(u => u.email === body.email);
    if (user) {
      return HttpResponse.json({ data: user, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Invalid credentials', success: false }, { status: 401 });
  }),

  http.post(`${API_BASE}/auth/logout`, async () => {
    await delay(100);
    return HttpResponse.json({ data: null, error: null, success: true });
  }),

  http.get(`${API_BASE}/auth/me`, async ({ request }) => {
    await delay(100);
    const authHeader = request.headers.get('authorization');
    if (authHeader) {
      const userId = parseInt(authHeader.replace('Bearer ', ''), 10);
      const user = mockUsers.find(u => u.userID === userId);
      if (user) {
        return HttpResponse.json({ data: user, error: null, success: true });
      }
    }
    return HttpResponse.json({ data: null, error: 'Not authenticated', success: false }, { status: 401 });
  }),

  http.get(`${API_BASE}/patients`, async ({ request }) => {
    await delay(300);
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20', 10);
    const search = url.searchParams.get('search') || '';
    
    let patients = mockUsers.filter(u => u.role === 'patient');
    if (search) {
      const s = search.toLowerCase();
      patients = patients.filter(p => 
        p.fullName.toLowerCase().includes(s) || 
        p.email.toLowerCase().includes(s)
      );
    }
    
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    
    return HttpResponse.json({
      data: {
        data: patients.slice(start, end),
        total: patients.length,
        page,
        pageSize,
        totalPages: Math.ceil(patients.length / pageSize),
      },
      error: null,
      success: true,
    });
  }),

  http.get(`${API_BASE}/patients/:id`, async ({ params }) => {
    await delay(200);
    const id = parseInt(params.id as string, 10);
    const patient = mockUsers.find(u => u.userID === id && u.role === 'patient');
    if (patient) {
      return HttpResponse.json({ data: patient, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Not found', success: false }, { status: 404 });
  }),

  http.post(`${API_BASE}/patients`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    const newPatient = { ...body, userID: Date.now(), recordID: Date.now() };
    return HttpResponse.json({ data: newPatient, error: null, success: true });
  }),

  http.put(`${API_BASE}/patients/:id`, async ({ params, request }) => {
    await delay(300);
    const id = parseInt(params.id as string, 10);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, userID: id }, error: null, success: true });
  }),

  http.get(`${API_BASE}/doctors`, async () => {
    await delay(200);
    const doctors = mockUsers.filter(u => u.role === 'doctor');
    return HttpResponse.json({ data: doctors, error: null, success: true });
  }),

  http.get(`${API_BASE}/secretaries`, async () => {
    await delay(200);
    const secretaries = mockUsers.filter(u => u.role === 'secretary');
    return HttpResponse.json({ data: secretaries, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/record`, async ({ params }) => {
    await delay(200);
    const patientID = parseInt(params.id as string, 10);
    const record = mockMedicalRecords.find(r => r.patientID === patientID);
    if (record) {
      return HttpResponse.json({ data: record, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Not found', success: false }, { status: 404 });
  }),

  http.put(`${API_BASE}/patients/:id/record`, async ({ params, request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, recordID: parseInt(params.id as string, 10) }, error: null, success: true });
  }),

  http.post(`${API_BASE}/patients/:id/record/validate`, async () => {
    await delay(300);
    return HttpResponse.json({ data: { valid: true, issues: [] }, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/visits`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const visits = mockClinicalVisits.filter(v => v.recordID === recordID);
    return HttpResponse.json({ data: visits, error: null, success: true });
  }),

  http.get(`${API_BASE}/visits/:id`, async ({ params }) => {
    await delay(200);
    const id = parseInt(params.id as string, 10);
    const visit = mockClinicalVisits.find(v => v.id === id);
    if (visit) {
      return HttpResponse.json({ data: visit, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Not found', success: false }, { status: 404 });
  }),

  http.get(`${API_BASE}/visits/:id/events`, async ({ params }) => {
    await delay(200);
    const visitID = parseInt(params.id as string, 10);
    const events = mockClinicalEvents.filter(e => e.visitID === visitID);
    return HttpResponse.json({ data: events, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/attacks`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
    const events = mockAttackEvents.filter(e => visitIDs.includes(e.visitID));
    return HttpResponse.json({ data: events, error: null, success: true });
  }),

  http.get(`${API_BASE}/attacks/:id/symptoms`, async ({ params }) => {
    await delay(200);
    const attackID = parseInt(params.id as string, 10);
    const symptoms = mockAttackSymptoms.filter(s => s.attackID === attackID);
    return HttpResponse.json({ data: symptoms, error: null, success: true });
  }),

  http.get(`${API_BASE}/visits/:id/labs`, async ({ params }) => {
    await delay(200);
    const visitID = parseInt(params.id as string, 10);
    const labs = mockLaboratoryResults.filter(l => l.visitID === visitID);
    return HttpResponse.json({ data: labs, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/labs`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
    const labs = mockLaboratoryResults.filter(l => visitIDs.includes(l.visitID));
    return HttpResponse.json({ data: labs, error: null, success: true });
  }),

  http.get(`${API_BASE}/visits/:id/measurements`, async ({ params }) => {
    await delay(200);
    const visitID = parseInt(params.id as string, 10);
    const measurements = mockLabMeasurements.filter(m => m.visitID === visitID);
    return HttpResponse.json({ data: measurements, error: null, success: true });
  }),

  http.get(`${API_BASE}/visits/:id/treatments`, async ({ params }) => {
    await delay(200);
    const visitID = parseInt(params.id as string, 10);
    const treatments = mockTreatments.filter(t => t.visitID === visitID);
    return HttpResponse.json({ data: treatments, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/treatments`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
    const treatments = mockTreatments.filter(t => visitIDs.includes(t.visitID));
    return HttpResponse.json({ data: treatments, error: null, success: true });
  }),

  http.post(`${API_BASE}/treatments`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, treatmentID: Date.now() }, error: null, success: true });
  }),

  http.put(`${API_BASE}/treatments/:id`, async ({ params, request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, treatmentID: parseInt(params.id as string, 10) }, error: null, success: true });
  }),

  http.get(`${API_BASE}/visits/:id/treatment-episodes`, async ({ params }) => {
    await delay(200);
    const visitID = parseInt(params.id as string, 10);
    const episodes = mockTreatmentEpisodes.filter(t => t.visitID === visitID);
    return HttpResponse.json({ data: episodes, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/documents`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const docs = mockMedicalDocuments.filter(d => d.recordID === recordID);
    return HttpResponse.json({ data: docs, error: null, success: true });
  }),

  http.post(`${API_BASE}/patients/:id/documents`, async ({ request }) => {
    await delay(1000);
    const formData = await request.formData();
    const file = formData.get('file') as File;
    return HttpResponse.json({ 
      data: { 
        documentID: Date.now(), 
        fileName: file.name, 
        uploadDate: new Date().toISOString().split('T')[0], 
        source: formData.get('source') as string, 
        type: formData.get('type') as 'MRI' | 'Report', 
        recordID: parseInt(formData.get('recordID') as string, 10), 
        uploadedBy: 1, 
        filePath: `/documents/${file.name}` 
      }, 
      error: null, 
      success: true 
    });
  }),

  http.get(`${API_BASE}/patients/:id/mri`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
    const studies = mockMRIStudies.filter(s => visitIDs.includes(s.visitID));
    return HttpResponse.json({ data: studies, error: null, success: true });
  }),

  http.get(`${API_BASE}/visits/:id/mri`, async ({ params }) => {
    await delay(200);
    const visitID = parseInt(params.id as string, 10);
    const studies = mockMRIStudies.filter(s => s.visitID === visitID);
    return HttpResponse.json({ data: studies, error: null, success: true });
  }),

  http.post(`${API_BASE}/patients/:id/mri`, async ({ request }) => {
    await delay(2000);
    const formData = await request.formData();
    const file = formData.get('file') as File;
    return HttpResponse.json({ 
      data: { 
        id: Date.now(), 
        visitID: parseInt(formData.get('visitID') as string, 10), 
        studyDate: new Date().toISOString().split('T')[0], 
        region: 'brain', 
        scannerType: 'Unknown', 
        fieldStrength: '3T', 
        dicPath: `/dicom/${file.name}` 
      }, 
      error: null, 
      success: true 
    });
  }),

  http.get(`${API_BASE}/appointments`, async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const patientID = url.searchParams.get('patientID');
    const doctorID = url.searchParams.get('doctorID');
    
    let appointments = mockAppointments;
    if (patientID) appointments = appointments.filter(a => a.patientID === parseInt(patientID, 10));
    if (doctorID) appointments = appointments.filter(a => a.doctorID === parseInt(doctorID, 10));
    
    return HttpResponse.json({ data: appointments, error: null, success: true });
  }),

  http.post(`${API_BASE}/appointments`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, appointmentID: Date.now() }, error: null, success: true });
  }),

  http.put(`${API_BASE}/appointments/:id`, async ({ params, request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, appointmentID: parseInt(params.id as string, 10) }, error: null, success: true });
  }),

  http.delete(`${API_BASE}/appointments/:id`, async () => {
    await delay(200);
    return HttpResponse.json({ data: null, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/tests`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const visitIDs = mockClinicalVisits.filter(v => v.recordID === recordID).map(v => v.id);
    const tests = mockMedicalTests.filter(t => visitIDs.includes(t.visitID));
    return HttpResponse.json({ data: tests, error: null, success: true });
  }),

  http.get(`${API_BASE}/visits/:id/tests`, async ({ params }) => {
    await delay(200);
    const visitID = parseInt(params.id as string, 10);
    const tests = mockMedicalTests.filter(t => t.visitID === visitID);
    return HttpResponse.json({ data: tests, error: null, success: true });
  }),

  http.post(`${API_BASE}/tests`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, testID: Date.now() }, error: null, success: true });
  }),

  http.get(`${API_BASE}/tests/:id/results`, async ({ params }) => {
    await delay(200);
    const testID = parseInt(params.id as string, 10);
    const results = mockTestResults.filter(r => r.testID === testID);
    return HttpResponse.json({ data: results, error: null, success: true });
  }),

  http.post(`${API_BASE}/tests/:id/results`, async ({ params, request }) => {
    await delay(300);
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ data: { ...body, resultID: Date.now(), testID: parseInt(params.id as string, 10) }, error: null, success: true });
  }),

  http.get(`${API_BASE}/notifications`, async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const userID = url.searchParams.get('userID');
    if (userID) {
      const notifications = mockNotifications.filter(n => n.userID === parseInt(userID, 10));
      return HttpResponse.json({ data: notifications, error: null, success: true });
    }
    return HttpResponse.json({ data: [], error: null, success: true });
  }),

  http.patch(`${API_BASE}/notifications/:id/read`, async () => {
    await delay(100);
    return HttpResponse.json({ data: null, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/predictions/readiness`, async ({ params }) => {
    await delay(200);
    const patientID = parseInt(params.id as string, 10);
    const readiness = mockPredictionReadiness[patientID] || { ready: false, missing: ['Insufficient clinical data'] };
    return HttpResponse.json({ data: readiness, error: null, success: true });
  }),

  http.post(`${API_BASE}/patients/:id/predictions`, async ({ params }) => {
    await delay(3000);
    const patientID = parseInt(params.id as string, 10);
    const visitID = 1;
    const prediction = generateMockPrediction(patientID, visitID);
    return HttpResponse.json({ data: prediction, error: null, success: true });
  }),

  http.get(`${API_BASE}/patients/:id/predictions`, async ({ params, request }) => {
    await delay(200);
    const patientID = parseInt(params.id as string, 10);
    const url = new URL(request.url);
    const approvedOnly = url.searchParams.get('approvedOnly') === 'true';
    
    let predictions = mockPredictions.filter(p => p.recordID === patientID);
    if (approvedOnly) {
      predictions = predictions.filter(p => p.status === 'approved');
    }
    return HttpResponse.json({ data: predictions, error: null, success: true });
  }),

  http.get(`${API_BASE}/predictions/:id`, async ({ params }) => {
    await delay(200);
    const id = parseInt(params.id as string, 10);
    const prediction = mockPredictions.find(p => p.predictionID === id);
    if (prediction) {
      return HttpResponse.json({ data: prediction, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Not found', success: false }, { status: 404 });
  }),

  http.post(`${API_BASE}/predictions/:id/save-report`, async ({ params }) => {
    await delay(500);
    const id = parseInt(params.id as string, 10);
    const prediction = mockPredictions.find(p => p.predictionID === id);
    if (prediction) {
      return HttpResponse.json({ data: { ...prediction, status: 'saved' }, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Not found', success: false }, { status: 404 });
  }),

  http.post(`${API_BASE}/predictions/:id/approve`, async ({ params }) => {
    await delay(500);
    const id = parseInt(params.id as string, 10);
    const prediction = mockPredictions.find(p => p.predictionID === id);
    if (prediction) {
      return HttpResponse.json({ data: { ...prediction, status: 'approved' }, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Not found', success: false }, { status: 404 });
  }),

  http.get(`${API_BASE}/patients/:id/predictions/compare`, async ({ request }) => {
    await delay(200);
    const url = new URL(request.url);
    const ids = url.searchParams.get('ids')?.split(',').map(Number) || [];
    const predictions = mockPredictions.filter(p => ids.includes(p.predictionID));
    return HttpResponse.json({ data: predictions, error: null, success: true });
  }),

  http.get(`${API_BASE}/reports/:id`, async ({ params }) => {
    await delay(200);
    const id = parseInt(params.id as string, 10);
    const report = mockMedicalReports.find(r => r.reportID === id);
    if (report) {
      return HttpResponse.json({ data: report, error: null, success: true });
    }
    return HttpResponse.json({ data: null, error: 'Not found', success: false }, { status: 404 });
  }),

  http.get(`${API_BASE}/patients/:id/reports`, async ({ params }) => {
    await delay(200);
    const patientID = parseInt(params.id as string, 10);
    const reports = mockMedicalReports.filter(r => r.patientID === patientID);
    return HttpResponse.json({ data: reports, error: null, success: true });
  }),

  http.post(`${API_BASE}/predictions/:id/report`, async ({ params }) => {
    await delay(2000);
    const predictionID = parseInt(params.id as string, 10);
    return HttpResponse.json({ 
      data: { 
        reportID: Date.now(), 
        reportDate: new Date().toISOString().split('T')[0], 
        reportType: 'Prediction Report', 
        predictionID, 
        patientID: 1, 
        filePath: `/reports/prediction_${predictionID}.pdf` 
      }, 
      error: null, 
      success: true 
    });
  }),

  http.get(`${API_BASE}/patients/:id/uploaded-records`, async ({ params }) => {
    await delay(200);
    const recordID = parseInt(params.id as string, 10);
    const records = mockUploadedRecords.filter(r => r.recordID === recordID);
    return HttpResponse.json({ data: records, error: null, success: true });
  }),
];