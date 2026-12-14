import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { Alert } from '../../components/ui/Alert';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '../../components/ui/Tabs';
import { Modal } from '../../components/ui/Modal';
import { format } from 'date-fns';
import { ArrowLeft, Brain, FileText, Calendar, FlaskConical, Upload, AlertTriangle, CheckCircle, Save, Eye, Plus, Edit, Stethoscope } from 'lucide-react';
import { cn } from '../../utils/cn';

const tabs = [
  { id: 'overview', label: 'Overview', icon: FileText },
  { id: 'clinical', label: 'Clinical Events', icon: Calendar },
  { id: 'labs', label: 'Labs', icon: FlaskConical },
  { id: 'treatments', label: 'Treatments', icon: FileText },
  { id: 'documents', label: 'Documents', icon: Upload },
  { id: 'mri', label: 'MRI', icon: Brain },
  { id: 'tests', label: 'Tests', icon: FlaskConical },
  { id: 'predictions', label: 'Predictions', icon: Brain },
] as const;

type TabId = typeof tabs[number]['id'];

export function DoctorPatientRecord() {
  const { patientId } = useParams<{ patientId: string }>();
  
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [isValidateOpen, setIsValidateOpen] = useState(false);
  const [validating, setValidating] = useState(false);

  const pid = parseInt(patientId || '0', 10);

  const { data: patient, } = useQuery({
    queryKey: ['patient', pid],
    queryFn: () => api.patients.get(pid),
    enabled: !!pid,
  });

  const { data: record, } = useQuery({
    queryKey: ['record', pid],
    queryFn: () => api.records.get(pid),
    enabled: !!pid,
  });

  // Clinical data is keyed by record ID, which differs from the patient's user ID
  const recordId = patient?.data?.recordID ?? 0;

  const { data: visits, isLoading: visitsLoading } = useQuery({
    queryKey: ['visits', recordId],
    queryFn: () => api.visits.listByRecord(recordId),
    enabled: !!recordId,
  });

  const { data: attacks, isLoading: attacksLoading } = useQuery({
    queryKey: ['attacks', recordId],
    queryFn: () => api.attackEvents.listByRecord(recordId),
    enabled: !!recordId,
  });

  const { data: labs, isLoading: labsLoading } = useQuery({
    queryKey: ['labs', recordId],
    queryFn: () => api.labs.listByRecord(recordId),
    enabled: !!recordId,
  });

  const { data: treatments, isLoading: treatmentsLoading } = useQuery({
    queryKey: ['treatments', recordId],
    queryFn: () => api.treatments.listByRecord(recordId),
    enabled: !!recordId,
  });

  const { data: documents, isLoading: documentsLoading } = useQuery({
    queryKey: ['documents', recordId],
    queryFn: () => api.documents.listByRecord(recordId),
    enabled: !!recordId,
  });

  const { data: mriStudies, isLoading: mriLoading } = useQuery({
    queryKey: ['mri', recordId],
    queryFn: () => api.mri.listByRecord(recordId),
    enabled: !!recordId,
  });

  const { data: tests, isLoading: testsLoading } = useQuery({
    queryKey: ['tests', recordId],
    queryFn: () => api.tests.listByPatient(recordId),
    enabled: !!recordId,
  });

  const { data: predictions, isLoading: predictionsLoading } = useQuery({
    queryKey: ['predictions', recordId],
    queryFn: () => api.predictions.listByPatient(recordId, false),
    enabled: !!recordId,
  });

  const handleValidate = async () => {
    setValidating(true);
    try {
      await api.records.validate(record?.data?.recordID || 0);
      alert('Record validated successfully!');
      setIsValidateOpen(false);
    } catch {
      alert('Validation failed');
    } finally {
      setValidating(false);
    }
  };

  const handleRunPrediction = async () => {
    if (!visits?.data?.length) return;
    const latestVisit = visits.data[visits.data.length - 1];
    try {
      await api.predictions.run(recordId, latestVisit.id);
      alert('Prediction started! Check the Predictions tab shortly.');
    } catch {
      alert('Failed to start prediction');
    }
  };

  if (!patient?.data) return null;

  const patientData = patient.data;
  const recordData = record?.data;
  const isRecordValidated = recordData?.validated;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/doctor/patients" className="p-2 rounded-lg text-surface-500 hover:bg-surface-100 hover:text-surface-700">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-1">
            <h1 className="font-display text-2xl font-bold text-surface-900">
              {patientData.fullName}
            </h1>
            <Badge variant="default" size="sm">ID: {patientData.userID}</Badge>
            {!isRecordValidated && (
              <Badge variant="pending" size="sm">Record Not Validated</Badge>
            )}
          </div>
          <p className="text-surface-600 text-sm">
            DOB: {patientData.dateOfBirth} • {patientData.gender} • {patientData.ethnicity}
          </p>
        </div>
        <Link to="/doctor/visits/new" state={{ patientID: patientData.userID }}>
          <Button size="sm">
            <Stethoscope className="w-4 h-4" />
            Record visit
          </Button>
        </Link>
        {!isRecordValidated && recordData && (
          <Button variant="outline" onClick={() => setIsValidateOpen(true)} size="sm">
            <CheckCircle className="w-4 h-4 mr-2" />
            Validate Record
          </Button>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as typeof activeTab)}>
        <TabsList className="grid w-full grid-cols-4 sm:grid-cols-8 gap-1">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="gap-1.5">
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-4">
              <p className="text-sm text-surface-500 mb-1">Diagnosis Date</p>
              <p className="font-medium text-surface-900">{recordData?.diagnosisDate || '—'}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-surface-500 mb-1">Last Updated</p>
              <p className="font-medium text-surface-900">{recordData?.dateUpdated || '—'}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-surface-500 mb-1">Clinical Visits</p>
              <p className="font-medium text-surface-900">{visits?.data?.length || 0}</p>
            </Card>
            <Card className="p-4">
              <p className="text-sm text-surface-500 mb-1">MRI Studies</p>
              <p className="font-medium text-surface-900">{mriStudies?.data?.length || 0}</p>
            </Card>
          </div>

          <Card>
            <div className="p-6 border-b border-surface-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-surface-900">Recent Clinical Visits</h2>
            </div>
            <div className="p-6">
              {visitsLoading ? (
                <TableSkeleton rows={3} columns={4} />
              ) : visits?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No clinical visits recorded</p>
              ) : (
                <Table
                  data={(visits?.data ?? []).slice(0, 5)}
                  keyExtractor={(v) => v.id}
                  columns={[
                    { key: 'date', header: 'Date', render: (v) => format(new Date(v.visitDate), 'MMM d, yyyy') },
                    { key: 'type', header: 'Type', render: (v) => v.visitType },
                    { key: 'edss', header: 'EDSS', render: (v) => v.edss.toString() },
                    { key: 'doctor', header: 'Doctor', render: () => 'Dr. Sarah Mitchell' },
                  ]}
                />
              )}
            </div>
          </Card>

          <Card>
            <div className="p-6 border-b border-surface-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-surface-900">Attack/Relapse History</h2>
            </div>
            <div className="p-6">
              {attacksLoading ? (
                <TableSkeleton rows={3} columns={4} />
              ) : attacks?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No attacks/relapses recorded</p>
              ) : (
                <Table
                  data={attacks?.data ?? []}
                  keyExtractor={(a) => a.id}
                  columns={[
                    { key: 'date', header: 'Date', render: (a) => format(new Date(a.attackDate), 'MMM d, yyyy') },
                    { key: 'type', header: 'Type', render: (a) => a.eventType },
                    { key: 'phenotype', header: 'Phenotype', render: (a) => a.phenotype },
                    { key: 'number', header: '#', render: (a) => a.attackNumber.toString() },
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="clinical" className="space-y-6">
          <Card>
            <div className="p-6 border-b border-surface-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-surface-900">Attacks & Relapses</h2>
              <Button variant="outline" size="sm" disabled>
                <Plus className="w-4 h-4 mr-2" />
                Add Event
              </Button>
            </div>
            <div className="p-6">
              {attacksLoading ? (
                <TableSkeleton rows={5} columns={5} />
              ) : attacks?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No clinical events recorded</p>
              ) : (
                <Table
                  data={attacks?.data ?? []}
                  keyExtractor={(a) => a.id}
                  columns={[
                    { key: 'date', header: 'Date', render: (a) => format(new Date(a.attackDate), 'MMM d, yyyy') },
                    { key: 'type', header: 'Type', render: (a) => a.eventType },
                    { key: 'phenotype', header: 'Phenotype', render: (a) => a.phenotype },
                    { key: 'number', header: 'Attack #', render: (a) => a.attackNumber.toString() },
                    { key: 'actions', header: 'Actions', render: () => (
                      <Button variant="ghost" size="sm" disabled>View</Button>
                    )},
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="labs" className="space-y-6">
          <Card>
            <div className="p-6 border-b border-surface-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-surface-900">Laboratory Results</h2>
            </div>
            <div className="p-6">
              {labsLoading ? (
                <TableSkeleton rows={5} columns={4} />
              ) : labs?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No lab results recorded</p>
              ) : (
                <Table
                  data={labs?.data ?? []}
                  keyExtractor={(l) => l.labID}
                  columns={[
                    { key: 'name', header: 'Test', render: (l) => l.testName },
                    { key: 'value', header: 'Result', render: (l) => l.resultValue },
                    { key: 'date', header: 'Date', render: (l) => format(new Date(l.dateTaken), 'MMM d, yyyy') },
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="treatments" className="space-y-6">
          <Card>
            <div className="p-6 border-b border-surface-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-surface-900">Treatment History</h2>
            </div>
            <div className="p-6">
              {treatmentsLoading ? (
                <TableSkeleton rows={5} columns={5} />
              ) : treatments?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No treatments recorded</p>
              ) : (
                <Table
                  data={treatments?.data ?? []}
                  keyExtractor={(t) => t.treatmentID}
                  columns={[
                    { key: 'name', header: 'Treatment', render: (t) => t.treatmentName },
                    { key: 'start', header: 'Start Date', render: (t) => format(new Date(t.startDate), 'MMM d, yyyy') },
                    { key: 'end', header: 'End Date', render: (t) => t.endDate ? format(new Date(t.endDate), 'MMM d, yyyy') : 'Ongoing' },
                    { key: 'phase', header: 'Phase', render: (t) => (t as any).phase || '—' },
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900">Medical Documents</h2>
            <Button variant="outline" size="sm" disabled>
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>
          </div>
          <Card>
            <div className="p-6">
              {documentsLoading ? (
                <TableSkeleton rows={5} columns={4} />
              ) : documents?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No documents uploaded</p>
              ) : (
                <Table
                  data={documents?.data ?? []}
                  keyExtractor={(d) => d.documentID}
                  columns={[
                    { key: 'name', header: 'Document', render: (d) => (
                      <div className="flex items-center gap-3">
                        <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center', d.type === 'MRI' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600')}>
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium text-surface-900">{d.fileName}</p>
                          <p className="text-sm text-surface-500">{d.type} • {format(new Date(d.uploadDate), 'MMM d, yyyy')}</p>
                        </div>
                      </div>
                    )},
                    { key: 'source', header: 'Source', render: (d) => d.source },
                    { key: 'type', header: 'Type', render: (d) => <Badge variant={d.type === 'MRI' ? 'info' : 'default'}>{d.type}</Badge> },
                    { key: 'actions', header: 'Actions', render: (_d) => (
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" disabled><Edit className="w-4 h-4" /></Button>
                      </div>
                    )},
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="mri" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900">MRI Studies</h2>
            <Button variant="outline" size="sm" disabled>
              <Upload className="w-4 h-4 mr-2" />
              Upload MRI
            </Button>
          </div>
          <Card>
            <div className="p-6">
              {mriLoading ? (
                <TableSkeleton rows={5} columns={4} />
              ) : mriStudies?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No MRI studies recorded</p>
              ) : (
                <Table
                  data={mriStudies?.data ?? []}
                  keyExtractor={(m) => m.id}
                  columns={[
                    { key: 'date', header: 'Study Date', render: (m) => format(new Date(m.studyDate), 'MMM d, yyyy') },
                    { key: 'region', header: 'Region', render: (m) => m.region },
                    { key: 'scanner', header: 'Scanner', render: (m) => `${m.scannerType} ${m.fieldStrength}` },
                    { key: 'actions', header: 'Actions', render: () => (
                      <Button variant="ghost" size="sm" disabled>View</Button>
                    )},
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="tests" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900">Medical Tests</h2>
            <Button variant="outline" size="sm" disabled>
              <Plus className="w-4 h-4 mr-2" />
              Request Test
            </Button>
          </div>
          <Card>
            <div className="p-6">
              {testsLoading ? (
                <TableSkeleton rows={5} columns={4} />
              ) : tests?.data?.length === 0 ? (
                <p className="text-surface-500 text-center py-4">No tests requested</p>
              ) : (
                <Table
                  data={tests?.data ?? []}
                  keyExtractor={(t) => t.testID}
                  columns={[
                    { key: 'name', header: 'Test', render: (t) => t.testName },
                    { key: 'date', header: 'Requested', render: (t) => format(new Date(t.requestDate), 'MMM d, yyyy') },
                    { key: 'status', header: 'Status', render: (t) => <Badge variant="default">{t.status}</Badge> },
                    { key: 'actions', header: 'Actions', render: (t) => (
                      <div className="flex items-center gap-1">
                        {t.status === 'result_available' && <Button variant="ghost" size="sm">View Result</Button>}
                        <Button variant="ghost" size="sm" disabled>Details</Button>
                      </div>
                    )},
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-surface-900">AI Predictions</h2>
              <p className="text-sm text-surface-500">Relapse risk predictions for this patient</p>
            </div>
            <Button 
              onClick={handleRunPrediction} 
              disabled={!isRecordValidated || !visits?.data?.length}
              className="hidden sm:inline-flex"
            >
              <Brain className="w-4 h-4 mr-2" />
              Run Prediction
            </Button>
          </div>

          {!isRecordValidated && (
            <Alert variant="warning" className="mb-4">
              <AlertTriangle className="w-4 h-4 mr-2" />
              <strong>Record must be validated</strong> before running AI prediction. Please validate the medical record first.
            </Alert>
          )}

          <Card>
            <div className="p-6">
              {predictionsLoading ? (
                <TableSkeleton rows={5} columns={5} />
              ) : predictions?.data?.length === 0 ? (
                <div className="text-center py-8">
                  <Brain className="w-12 h-12 text-surface-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-surface-900 mb-2">No predictions yet</h3>
                  <p className="text-surface-500 mb-4">Run a prediction to generate relapse risk estimates.</p>
                  <Button onClick={handleRunPrediction} disabled={!isRecordValidated || !visits?.data?.length}>
                    <Brain className="w-4 h-4 mr-2" />
                    Run First Prediction
                  </Button>
                </div>
              ) : (
                <Table
                  data={predictions?.data ?? []}
                  keyExtractor={(p) => p.predictionID}
                  columns={[
                    { key: 'date', header: 'Date', render: (p) => format(new Date(p.predictionDate), 'MMM d, yyyy') },
                    { key: 'risk12', header: '12-Month Risk', render: (p) => (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-surface-900">{p.probability12Months}%</span>
                        <Badge variant={p.riskLevel12Months.toLowerCase() as any} size="sm">{p.riskLevel12Months}</Badge>
                      </div>
                    )},
                    { key: 'risk24', header: '24-Month Risk', render: (p) => (
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-surface-900">{p.probability24Months}%</span>
                        <Badge variant={p.riskLevel24Months.toLowerCase() as any} size="sm">{p.riskLevel24Months}</Badge>
                      </div>
                    )},
                    { key: 'status', header: 'Status', render: (p) => (
                      <Badge variant={p.status === 'approved' ? 'approved' : p.status === 'saved' ? 'saved' : 'pending'} dot>
                        {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                      </Badge>
                    )},
                    { key: 'actions', header: 'Actions', render: (p) => (
                      <div className="flex items-center gap-1">
                        <Link to={`/doctor/predictions/${p.predictionID}`}>
                          <Button variant="ghost" size="sm">View</Button>
                        </Link>
                        {p.status !== 'approved' && (
                          <Button variant="outline" size="sm" onClick={() => api.predictions.approve(p.predictionID)}>
                            Approve
                          </Button>
                        )}
                        {p.status === 'draft' && (
                          <Button variant="ghost" size="sm" onClick={() => api.predictions.save(p.predictionID)}>
                            <Save className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    )},
                  ]}
                />
              )}
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <Modal
        isOpen={isValidateOpen}
        onClose={() => setIsValidateOpen(false)}
        title="Validate Medical Record"
        description="Confirm that the medical record is complete and accurate for AI prediction"
        size="md"
      >
        <Alert variant="info" className="mb-4">
          <AlertTriangle className="w-4 h-4 mr-2" />
          Validating the record confirms all clinical data, lab results, treatments, and MRI studies are complete and accurate. 
          This is required before running AI predictions.
        </Alert>
        <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
          <Button variant="outline" onClick={() => setIsValidateOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleValidate} loading={validating}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Validate Record
          </Button>
        </div>
      </Modal>
    </div>
  );
}