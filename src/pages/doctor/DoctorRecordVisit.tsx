import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  ArrowLeft, Stethoscope, Activity, Pill, FlaskConical, ClipboardList, Brain, CalendarCheck,
  Plus, Trash2, CheckCircle2, Save, UserRound, Search, Info, ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import type {
  Patient, VisitType, AttackPhenotype, AttackEventType, TreatmentPhase, TreatmentRoute, Prediction,
} from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { VisitMRIPanel, SectionTitle } from '../../components/visit/VisitMRIPanel';
import { fieldCls, smallFieldCls, labelCls, humanize } from '../../components/visit/formStyles';
import { cn } from '../../utils/cn';

const VISIT_TYPES: VisitType[] = ['initial', 'follow_up', 'routine', 'emergency'];
const PHENOTYPES: AttackPhenotype[] = ['optic_neuritis', 'myelitis', 'adem', 'encephalitis', 'other'];
const EVENT_TYPES: AttackEventType[] = ['attack', 'relapse'];
const PHASES: TreatmentPhase[] = ['induction', 'maintenance', 'taper', 'discontinued'];
const ROUTES: TreatmentRoute[] = ['oral', 'iv', 'subcutaneous', 'intramuscular'];
const SEVERITIES = ['mild', 'moderate', 'severe'];
const EDSS_STEPS = Array.from({ length: 21 }, (_, i) => i * 0.5);

interface SymptomRow { symptomCode: string; severity: string; durationDays: number }
interface TreatmentRow {
  treatmentName: string; treatmentCode: string; treatmentType: string; phase: TreatmentPhase; route: TreatmentRoute;
  dose: string; frequency: string; sessionsCount: number; startDate: string; endDate: string; complianceAssessment: string;
}
interface LabRow { labCode: string; value: string; abnormalFlag: boolean; measurementDate: string }
interface TestRow { testType: string; notes: string }

const today = () => format(new Date(), 'yyyy-MM-dd');

const sections = [
  { id: 'visit', label: 'Visit', icon: Stethoscope },
  { id: 'attack', label: 'Attack', icon: Activity },
  { id: 'treatment', label: 'Treatment', icon: Pill },
  { id: 'labs', label: 'Labs', icon: FlaskConical },
  { id: 'tests', label: 'Test requests', icon: ClipboardList },
  { id: 'mri', label: 'MRI & AI', icon: Brain },
  { id: 'prediction', label: 'Prediction', icon: CalendarCheck },
];

/**
 * Record a clinical visit (CLINICAL_VISIT with its ATTACK_EVENT, ATTACK_SYMPTOM, TREATMENT_EPISODE,
 * LAB_MEASUREMENT and TEST_REQUEST rows), then attach MRI studies and run predictions.
 *
 * Entry points:
 *  - directly (sidebar "Record Visit"): the doctor picks the patient;
 *  - from an appointment (`?appointment=<id>`): the patient is identified automatically;
 *  - from a patient record (router state `{ patientID }`, kept out of the URL).
 */
export function DoctorRecordVisit() {
  const { user } = useAuth();
  const doctorID = user?.userID ?? 0;
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const [params] = useSearchParams();
  const appointmentID = params.get('appointment') ? Number(params.get('appointment')) : null;
  const statePatientID = (location.state as { patientID?: number } | null)?.patientID ?? null;

  // ---------- patient ----------
  const { data: appointmentRes, isLoading: aptLoading } = useQuery({
    queryKey: ['appointment', appointmentID],
    queryFn: () => api.appointments.get(appointmentID as number),
    enabled: appointmentID != null,
  });
  const appointment = appointmentRes?.data ?? null;

  const { data: patientsRes } = useQuery({
    queryKey: ['patients', 'all'],
    queryFn: () => api.patients.list(1, 200),
  });
  const patients = patientsRes?.data?.data ?? [];

  const [pickedPatientID, setPickedPatientID] = useState<number | null>(statePatientID);
  const [patientSearch, setPatientSearch] = useState('');
  const patientID = appointment?.patientID ?? pickedPatientID;
  const patient: Patient | undefined = patients.find(p => p.userID === patientID);
  const lockedPatient = appointment != null;

  const { data: recordRes } = useQuery({
    queryKey: ['record', patientID],
    queryFn: () => api.records.get(patientID as number),
    enabled: patientID != null,
  });
  const record = recordRes?.data ?? null;

  const { data: priorVisits } = useQuery({
    queryKey: ['visits', 'record', record?.recordID],
    queryFn: () => api.visits.listByRecord(record!.recordID),
    enabled: !!record,
  });
  const { data: priorAttacks } = useQuery({
    queryKey: ['attacks', 'record', record?.recordID],
    queryFn: () => api.attackEvents.listByRecord(record!.recordID),
    enabled: !!record,
  });
  const lastVisit = useMemo(
    () => [...(priorVisits?.data ?? [])].sort((a, b) => b.visitDate.localeCompare(a.visitDate))[0],
    [priorVisits],
  );

  // ---------- visit form ----------
  // Defaults to the appointment's date when coming from a booking, else today.
  const [visitDateInput, setVisitDate] = useState<string | null>(null);
  const visitDate = visitDateInput ?? (appointment ? appointment.appointmentDate.slice(0, 10) : today());
  const [visitType, setVisitType] = useState<VisitType>('follow_up');
  const [edss, setEdss] = useState<string>('');
  const [notes, setNotes] = useState('');

  const [hasAttack, setHasAttack] = useState(false);
  const [attackDate, setAttackDate] = useState(today);
  const [phenotype, setPhenotype] = useState<AttackPhenotype>('optic_neuritis');
  const [eventType, setEventType] = useState<AttackEventType>('relapse');
  const [prodromal, setProdromal] = useState('');
  const [symptoms, setSymptoms] = useState<SymptomRow[]>([]);
  const attackNumber = (priorAttacks?.data?.length ?? 0) + 1;

  const [treatments, setTreatments] = useState<TreatmentRow[]>([]);
  const [labs, setLabs] = useState<LabRow[]>([]);
  const [tests, setTests] = useState<TestRow[]>([]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [savedVisitID, setSavedVisitID] = useState<number | null>(null);
  const saved = savedVisitID != null;

  // ---------- prediction ----------
  const [running, setRunning] = useState(false);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const { data: readinessRes } = useQuery({
    queryKey: ['readiness', record?.recordID],
    queryFn: () => api.predictions.getReadiness(record!.recordID),
    enabled: !!record,
  });
  const missing = readinessRes?.data?.missing ?? [];
  const predictionBlockedReason = !saved
    ? 'Save the visit first'
    : !record?.validated
      ? 'Record must be validated first'
      : missing.length
        ? `Missing data: ${missing.join(', ')}`
        : null;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!patientID) e.patient = 'Choose the patient for this visit';
    if (!visitDate) e.visitDate = 'Visit date is required';
    if (edss !== '' && (Number(edss) < 0 || Number(edss) > 10)) e.edss = 'EDSS must be between 0 and 10';
    if (hasAttack && !attackDate) e.attackDate = 'Attack date is required';
    treatments.forEach((t, i) => { if (!t.treatmentName.trim()) e[`t${i}`] = 'Treatment name is required'; });
    labs.forEach((l, i) => { if (!l.labCode.trim() || l.value === '') e[`l${i}`] = 'Lab code and value are required'; });
    tests.forEach((t, i) => { if (!t.testType.trim()) e[`r${i}`] = 'Test type is required'; });
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate() || !record) {
      if (patientID && !record) setSaveError('This patient has no medical record yet. Ask the secretary to create it first.');
      document.getElementById('visit')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setSaving(true);
    setSaveError('');
    try {
      const v = await api.visits.create({
        recordID: record.recordID,
        doctorID,
        appointmentID: appointment?.appointmentID,
        visitDate,
        visitType,
        edss: edss === '' ? NaN : Number(edss),
        notes,
      });
      if (!v.data) throw new Error(v.error || 'Could not save the visit');
      const visitID = v.data.id;

      if (hasAttack) {
        const a = await api.attackEvents.create({
          visitID, attackNumber, attackDate, phenotype, eventType,
          prodromalEvent: prodromal.split(',').map(s => s.trim()).filter(Boolean),
        });
        if (a.data) {
          const attackID = a.data.id;
          await Promise.all(symptoms.filter(s => s.symptomCode.trim()).map(s => api.attackSymptoms.create({ attackID, ...s })));
        }
      }
      await Promise.all([
        ...treatments.map(t => api.treatmentEpisodes.create({
          visitID, ...t, endDate: t.endDate || undefined,
          treatmentDurationDays: t.endDate ? Math.max(0, Math.round((+new Date(t.endDate) - +new Date(t.startDate)) / 86400000)) : 0,
        })),
        ...labs.map(l => api.labMeasurements.create({
          visitID, labCode: l.labCode, value: Number(l.value), abnormalFlag: l.abnormalFlag, measurementDate: l.measurementDate,
        })),
        ...tests.map(t => api.testRequests.create({
          visitID, doctorID, testType: t.testType, notes: t.notes, requestedAt: new Date().toISOString(),
        })),
      ]);
      if (appointment) await api.appointments.update(appointment.appointmentID, { status: 'completed' });
      queryClient.invalidateQueries({ queryKey: ['visits'] });
      queryClient.invalidateQueries({ queryKey: ['doctor-appointments'] });
      setSavedVisitID(visitID);
      setTimeout(() => document.getElementById('mri')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Could not save the visit. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const runPrediction = async () => {
    if (predictionBlockedReason || !record || savedVisitID == null) return;
    setRunning(true);
    const res = await api.predictions.run(record.recordID, savedVisitID);
    setPrediction(res.data);
    setRunning(false);
  };

  const filteredPatients = patients.filter(p =>
    !patientSearch || p.fullName.toLowerCase().includes(patientSearch.toLowerCase()) || String(p.userID) === patientSearch.trim(),
  );

  // Inputs are read-only once the visit is saved.
  const ro = saved;

  return (
    <div className="space-y-6 pb-24">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm text-primary-700 hover:underline mb-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <h1 className="font-display text-2xl font-bold text-brand-navy">Record Visit</h1>
          <p className="text-surface-600 mt-1">Document the clinical visit, then continue to MRI and prediction.</p>
        </div>
        {appointment && (
          <Badge variant="info" dot className="self-start sm:self-auto">
            From appointment · {format(new Date(appointment.appointmentDate), 'MMM d, yyyy')}
          </Badge>
        )}
      </div>

      {/* Sticky patient header */}
      {patient && (
        <div className="sticky top-16 z-30 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 bg-brand-nav/95 backdrop-blur border-y border-brand-line">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-2 font-semibold text-brand-navy">
              <UserRound className="w-4 h-4" /> {patient.fullName}
            </span>
            <span className="text-surface-600">ID #{patient.userID}</span>
            {record && <span className="text-surface-600">Record #{record.recordID}</span>}
            {record && (
              <Badge variant={record.validated ? 'success' : 'warning'} size="sm">{record.validated ? 'Record validated' : 'Record not validated'}</Badge>
            )}
            {lastVisit && <span className="text-surface-500">Last visit {format(new Date(lastVisit.visitDate), 'MMM d, yyyy')} · EDSS {lastVisit.edss}</span>}
          </div>
        </div>
      )}

      {/* Section nav */}
      <nav aria-label="Visit sections" className="flex gap-2 overflow-x-auto pb-1">
        {sections.map(s => (
          <a key={s.id} href={`#${s.id}`} onClick={e => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-line bg-white px-3 py-1.5 text-xs font-semibold text-brand-blue hover:bg-brand-nav">
            <s.icon className="w-3.5 h-3.5" /> {s.label}
          </a>
        ))}
      </nav>

      {saved && (
        <Alert variant="success" title="Visit saved">
          The visit is recorded{appointment ? ' and the appointment is marked completed' : ''}. You can now upload MRI studies and run predictions below.
        </Alert>
      )}
      {saveError && <Alert variant="danger" dismissible onDismiss={() => setSaveError('')}>{saveError}</Alert>}

      {/* Patient + visit */}
      <Card id="visit" className="p-6 scroll-mt-36 space-y-6">
        <SectionTitle icon={Stethoscope} title="Patient & visit" subtitle="CLINICAL_VISIT" />

        {lockedPatient ? (
          <div className="flex items-start gap-3 rounded-xl bg-primary-50 border border-primary-100 p-4">
            <CheckCircle2 className="w-5 h-5 text-primary-700 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-primary-900">
              {aptLoading || !patient ? 'Identifying the patient from the appointment…' : (
                <>Patient identified automatically from the appointment: <strong>{patient.fullName}</strong> (ID #{patient.userID}).</>
              )}
            </p>
          </div>
        ) : (
          <div>
            <label htmlFor="patient-search" className={labelCls}>Patient</label>
            {patient && !ro ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-surface-200 p-3">
                <span className="text-sm"><strong>{patient.fullName}</strong> <span className="text-surface-500">· ID #{patient.userID}</span></span>
                <Button variant="ghost" size="sm" onClick={() => setPickedPatientID(null)}>Change</Button>
              </div>
            ) : patient ? (
              <p className="text-sm"><strong>{patient.fullName}</strong> · ID #{patient.userID}</p>
            ) : (
              <>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
                  <input id="patient-search" value={patientSearch} onChange={e => setPatientSearch(e.target.value)}
                    placeholder="Search by name or patient ID" className={cn(fieldCls, 'pl-10')} />
                </div>
                <ul className="mt-2 max-h-56 overflow-y-auto rounded-xl border border-surface-200 divide-y divide-surface-100" role="listbox" aria-label="Patients">
                  {filteredPatients.length === 0 && <li className="p-3 text-sm text-surface-500">No patients match.</li>}
                  {filteredPatients.map(p => (
                    <li key={p.userID}>
                      <button type="button" role="option" aria-selected={false} onClick={() => { setPickedPatientID(p.userID); setErrors(e => ({ ...e, patient: '' })); }}
                        className="w-full text-left px-3 py-2.5 text-sm hover:bg-brand-nav">
                        <span className="font-medium text-surface-900">{p.fullName}</span>
                        <span className="text-surface-500"> · ID #{p.userID}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {errors.patient && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.patient}</p>}
          </div>
        )}

        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="visit-date" className={labelCls}>Visit date</label>
            <input id="visit-date" type="date" value={visitDate} disabled={ro} onChange={e => setVisitDate(e.target.value)} className={fieldCls} />
            {errors.visitDate && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.visitDate}</p>}
          </div>
          <div>
            <label htmlFor="visit-type" className={labelCls}>Visit type</label>
            <select id="visit-type" value={visitType} disabled={ro} onChange={e => setVisitType(e.target.value as VisitType)} className={fieldCls}>
              {VISIT_TYPES.map(t => <option key={t} value={t}>{humanize(t)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="edss" className={labelCls}>EDSS score</label>
            <select id="edss" value={edss} disabled={ro} onChange={e => setEdss(e.target.value)} className={fieldCls}>
              <option value="">Not assessed</option>
              {EDSS_STEPS.map(s => <option key={s} value={s}>{s.toFixed(1)}</option>)}
            </select>
            {lastVisit && <p className="mt-1.5 text-xs text-surface-500">Previous: {lastVisit.edss} ({format(new Date(lastVisit.visitDate), 'MMM yyyy')})</p>}
            {errors.edss && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.edss}</p>}
          </div>
        </div>
        <div>
          <label htmlFor="visit-notes" className={labelCls}>Clinical notes</label>
          <textarea id="visit-notes" value={notes} disabled={ro} onChange={e => setNotes(e.target.value)} rows={4}
            placeholder="History since last visit, examination, assessment and plan…" className={cn(fieldCls, 'resize-y')} />
        </div>
      </Card>

      {/* Attack */}
      <Card id="attack" className="p-6 scroll-mt-36 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SectionTitle icon={Activity} title="Attack / relapse" subtitle="ATTACK_EVENT · ATTACK_SYMPTOM" />
          <label className="inline-flex items-center gap-2 text-sm font-medium text-surface-700 cursor-pointer">
            <input type="checkbox" checked={hasAttack} disabled={ro} onChange={e => setHasAttack(e.target.checked)} className="w-4 h-4 accent-primary-600" />
            New attack reported at this visit
          </label>
        </div>
        {hasAttack ? (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className={labelCls}>Attack number</label>
                <input value={attackNumber} disabled className={fieldCls} aria-label="Attack number" />
              </div>
              <div>
                <label htmlFor="attack-date" className={labelCls}>Attack date</label>
                <input id="attack-date" type="date" value={attackDate} disabled={ro} onChange={e => setAttackDate(e.target.value)} className={fieldCls} />
                {errors.attackDate && <p className="mt-1.5 text-sm text-red-600" role="alert">{errors.attackDate}</p>}
              </div>
              <div>
                <label htmlFor="phenotype" className={labelCls}>Phenotype</label>
                <select id="phenotype" value={phenotype} disabled={ro} onChange={e => setPhenotype(e.target.value as AttackPhenotype)} className={fieldCls}>
                  {PHENOTYPES.map(p => <option key={p} value={p}>{p === 'adem' ? 'ADEM' : humanize(p)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="event-type" className={labelCls}>Event type</label>
                <select id="event-type" value={eventType} disabled={ro} onChange={e => setEventType(e.target.value as AttackEventType)} className={fieldCls}>
                  {EVENT_TYPES.map(t => <option key={t} value={t}>{humanize(t)}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="prodromal" className={labelCls}>Prodromal events</label>
              <input id="prodromal" value={prodromal} disabled={ro} onChange={e => setProdromal(e.target.value)} placeholder="e.g. fever, headache (comma separated)" className={fieldCls} />
            </div>
            <RowsTable
              title="Symptoms"
              headers={['Symptom', 'Severity', 'Duration (days)']}
              rows={symptoms}
              disabled={ro}
              addLabel="Add symptom"
              onAdd={() => setSymptoms(s => [...s, { symptomCode: '', severity: 'moderate', durationDays: 0 }])}
              onRemove={i => setSymptoms(s => s.filter((_, j) => j !== i))}
              render={(row, i) => {
                const set = (patch: Partial<SymptomRow>) => setSymptoms(s => s.map((r, j) => (j === i ? { ...r, ...patch } : r)));
                return [
                  <input key="c" aria-label="Symptom" value={row.symptomCode} disabled={ro} onChange={e => set({ symptomCode: e.target.value.toUpperCase().replace(/\s+/g, '_') })} placeholder="VISION_LOSS" className={smallFieldCls} />,
                  <select key="s" aria-label="Severity" value={row.severity} disabled={ro} onChange={e => set({ severity: e.target.value })} className={smallFieldCls}>
                    {SEVERITIES.map(s => <option key={s} value={s}>{humanize(s)}</option>)}
                  </select>,
                  <input key="d" aria-label="Duration in days" type="number" min={0} value={row.durationDays} disabled={ro} onChange={e => set({ durationDays: Math.max(0, Number(e.target.value)) })} className={smallFieldCls} />,
                ];
              }}
            />
          </>
        ) : (
          <p className="text-sm text-surface-500">No attack recorded. Tick the box if the patient reports a new attack or relapse.</p>
        )}
      </Card>

      {/* Treatment */}
      <Card id="treatment" className="p-6 scroll-mt-36 space-y-4">
        <SectionTitle icon={Pill} title="Treatment" subtitle="TREATMENT_EPISODE · started, changed or continued at this visit" />
        <div className="space-y-4">
          {treatments.map((t, i) => {
            const set = (patch: Partial<TreatmentRow>) => setTreatments(ts => ts.map((r, j) => (j === i ? { ...r, ...patch } : r)));
            return (
              <div key={i} className="rounded-xl border border-surface-200 p-4">
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <Field label="Treatment name" error={errors[`t${i}`]}><input value={t.treatmentName} disabled={ro} onChange={e => set({ treatmentName: e.target.value })} placeholder="e.g. Rituximab" className={smallFieldCls} /></Field>
                  <Field label="Code"><input value={t.treatmentCode} disabled={ro} onChange={e => set({ treatmentCode: e.target.value.toUpperCase() })} placeholder="RTX" className={smallFieldCls} /></Field>
                  <Field label="Type"><input value={t.treatmentType} disabled={ro} onChange={e => set({ treatmentType: e.target.value })} placeholder="b_cell_depletion" className={smallFieldCls} /></Field>
                  <Field label="Phase">
                    <select value={t.phase} disabled={ro} onChange={e => set({ phase: e.target.value as TreatmentPhase })} className={smallFieldCls}>
                      {PHASES.map(p => <option key={p} value={p}>{humanize(p)}</option>)}
                    </select>
                  </Field>
                  <Field label="Route">
                    <select value={t.route} disabled={ro} onChange={e => set({ route: e.target.value as TreatmentRoute })} className={smallFieldCls}>
                      {ROUTES.map(r => <option key={r} value={r}>{r === 'iv' ? 'IV' : humanize(r)}</option>)}
                    </select>
                  </Field>
                  <Field label="Dose"><input value={t.dose} disabled={ro} onChange={e => set({ dose: e.target.value })} placeholder="1000mg" className={smallFieldCls} /></Field>
                  <Field label="Frequency"><input value={t.frequency} disabled={ro} onChange={e => set({ frequency: e.target.value })} placeholder="every 6 months" className={smallFieldCls} /></Field>
                  <Field label="Sessions"><input type="number" min={0} value={t.sessionsCount} disabled={ro} onChange={e => set({ sessionsCount: Math.max(0, Number(e.target.value)) })} className={smallFieldCls} /></Field>
                  <Field label="Start date"><input type="date" value={t.startDate} disabled={ro} onChange={e => set({ startDate: e.target.value })} className={smallFieldCls} /></Field>
                  <Field label="End date"><input type="date" value={t.endDate} disabled={ro} onChange={e => set({ endDate: e.target.value })} className={smallFieldCls} /></Field>
                  <Field label="Compliance"><input value={t.complianceAssessment} disabled={ro} onChange={e => set({ complianceAssessment: e.target.value })} placeholder="adherent" className={smallFieldCls} /></Field>
                  {!ro && (
                    <div className="flex items-end">
                      <Button variant="ghost" size="sm" onClick={() => setTreatments(ts => ts.filter((_, j) => j !== i))}><Trash2 className="w-4 h-4" /> Remove</Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
          {treatments.length === 0 && <p className="text-sm text-surface-500">No treatment changes recorded.</p>}
          {!ro && (
            <Button variant="outline" size="sm" onClick={() => setTreatments(ts => [...ts, {
              treatmentName: '', treatmentCode: '', treatmentType: '', phase: 'maintenance', route: 'iv', dose: '', frequency: '',
              sessionsCount: 0, startDate: visitDate, endDate: '', complianceAssessment: '',
            }])}>
              <Plus className="w-4 h-4" /> Add treatment
            </Button>
          )}
        </div>
      </Card>

      {/* Labs */}
      <Card id="labs" className="p-6 scroll-mt-36 space-y-4">
        <SectionTitle icon={FlaskConical} title="Lab measurements" subtitle="LAB_MEASUREMENT" />
        <RowsTable
          headers={['Lab code', 'Value', 'Abnormal', 'Date']}
          rows={labs}
          disabled={ro}
          errors={labs.map((_, i) => errors[`l${i}`])}
          emptyText="No lab values recorded."
          addLabel="Add lab value"
          onAdd={() => setLabs(l => [...l, { labCode: '', value: '', abnormalFlag: false, measurementDate: visitDate }])}
          onRemove={i => setLabs(l => l.filter((_, j) => j !== i))}
          render={(row, i) => {
            const set = (patch: Partial<LabRow>) => setLabs(l => l.map((r, j) => (j === i ? { ...r, ...patch } : r)));
            return [
              <input key="c" aria-label="Lab code" value={row.labCode} disabled={ro} onChange={e => set({ labCode: e.target.value.toUpperCase() })} placeholder="MOG_IGG_TITER" className={smallFieldCls} />,
              <input key="v" aria-label="Value" type="number" step="any" value={row.value} disabled={ro} onChange={e => set({ value: e.target.value })} className={smallFieldCls} />,
              <input key="a" aria-label="Abnormal" type="checkbox" checked={row.abnormalFlag} disabled={ro} onChange={e => set({ abnormalFlag: e.target.checked })} className="w-4 h-4 accent-red-600" />,
              <input key="d" aria-label="Measurement date" type="date" value={row.measurementDate} disabled={ro} onChange={e => set({ measurementDate: e.target.value })} className={smallFieldCls} />,
            ];
          }}
        />
      </Card>

      {/* Test requests */}
      <Card id="tests" className="p-6 scroll-mt-36 space-y-4">
        <SectionTitle icon={ClipboardList} title="Test requests" subtitle="TEST_REQUEST · the secretary uploads the results later" />
        <RowsTable
          headers={['Test type', 'Notes']}
          rows={tests}
          disabled={ro}
          errors={tests.map((_, i) => errors[`r${i}`])}
          emptyText="No tests requested."
          addLabel="Request a test"
          onAdd={() => setTests(t => [...t, { testType: '', notes: '' }])}
          onRemove={i => setTests(t => t.filter((_, j) => j !== i))}
          render={(row, i) => {
            const set = (patch: Partial<TestRow>) => setTests(t => t.map((r, j) => (j === i ? { ...r, ...patch } : r)));
            return [
              <input key="t" aria-label="Test type" list="test-types" value={row.testType} disabled={ro} onChange={e => set({ testType: e.target.value })} placeholder="MRI Brain" className={smallFieldCls} />,
              <input key="n" aria-label="Notes" value={row.notes} disabled={ro} onChange={e => set({ notes: e.target.value })} placeholder="Optional" className={smallFieldCls} />,
            ];
          }}
        />
        <datalist id="test-types">
          <option value="MRI Brain" /><option value="MRI Spine" /><option value="MRI Orbits" />
          <option value="MOG-IgG titer" /><option value="AQP4-IgG" /><option value="CSF analysis" /><option value="OCT" /><option value="Visual evoked potentials" />
        </datalist>
      </Card>

      {/* Save bar */}
      {!saved && (
        <div className="sticky bottom-4 z-20">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl border border-brand-line bg-white/95 backdrop-blur px-5 py-3 shadow-elevated">
            <p className="text-sm text-surface-600">
              {patient ? <>Visit for <strong className="text-surface-900">{patient.fullName}</strong> on {visitDate ? format(new Date(visitDate), 'MMM d, yyyy') : '—'}</> : 'Choose a patient to record the visit.'}
            </p>
            <Button onClick={handleSave} loading={saving} disabled={saving}>
              <Save className="w-4 h-4" /> Save visit
            </Button>
          </div>
        </div>
      )}

      {/* MRI */}
      <div id="mri" className="scroll-mt-36">
        <VisitMRIPanel visitID={savedVisitID} recordID={record?.recordID ?? null} doctorID={doctorID} />
      </div>

      {/* Prediction */}
      <Card id="prediction" className="p-6 scroll-mt-36 space-y-4">
        <SectionTitle icon={CalendarCheck} title="Relapse risk prediction" subtitle="PREDICTION_RUN for this visit · doctor only" />
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={runPrediction} loading={running} disabled={!!predictionBlockedReason || running} aria-describedby="predict-reason">
            <Brain className="w-4 h-4" /> Run prediction
          </Button>
          {predictionBlockedReason && (
            <span id="predict-reason" className="inline-flex items-center gap-1.5 text-sm text-amber-700">
              <ShieldAlert className="w-4 h-4" /> {predictionBlockedReason}
            </span>
          )}
        </div>

        {prediction && (
          <div className="rounded-xl border border-brand-line bg-brand-nav p-5 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {([
                ['12 months', prediction.probability12Months, prediction.riskLevel12Months],
                ['24 months', prediction.probability24Months, prediction.riskLevel24Months],
              ] as const).map(([label, prob, level]) => (
                <div key={label} className="rounded-xl bg-white border border-surface-200 p-4">
                  <p className="text-sm text-surface-500">Relapse risk within {label}</p>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span className="text-3xl font-bold text-brand-navy tabular-nums">{prob}%</span>
                    <Badge variant={level.toLowerCase() as 'low' | 'moderate' | 'high'} dot>{level}</Badge>
                  </div>
                </div>
              ))}
            </div>
            <Alert variant="info" title="Uncertainty">
              These are probabilities, not certainties: a low risk does not mean no relapse, and a high risk does not mean a relapse will occur.
            </Alert>
            <p className="text-xs text-surface-600 flex items-start gap-1.5">
              <Info className="w-4 h-4 flex-shrink-0" />
              Data used: clinical record up to {format(new Date(prediction.dataUsed.dataSnapshotDate), 'MMM d, yyyy')} · MRI included: {prediction.mriUsed ? 'Yes' : 'No'} · Model {prediction.modelVersion}.
              Result is a draft until you review and approve it.
            </p>
            <Link to="/doctor/predictions" className="inline-block">
              <Button variant="outline" size="sm">Review &amp; approve in Predictions</Button>
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-surface-600 mb-1">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600" role="alert">{error}</span>}
    </label>
  );
}

function RowsTable<T>({
  title, headers, rows, render, onAdd, onRemove, disabled, errors, emptyText, addLabel = 'Add row',
}: {
  title?: string;
  headers: string[];
  rows: T[];
  render: (row: T, i: number) => React.ReactNode[];
  onAdd: () => void;
  onRemove: (i: number) => void;
  disabled?: boolean;
  errors?: (string | undefined)[];
  emptyText?: string;
  addLabel?: string;
}) {
  return (
    <div>
      {title && <h3 className="text-sm font-semibold text-primary-800 mb-2">{title}</h3>}
      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-surface-200">
          <table className="w-full text-sm">
            <thead className="bg-surface-50 text-surface-600">
              <tr>
                {headers.map(h => <th key={h} className="text-left font-semibold px-3 py-2 whitespace-nowrap">{h}</th>)}
                {!disabled && <th className="w-12"><span className="sr-only">Remove</span></th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-t border-surface-100 align-top">
                  {render(row, i).map((cell, c) => <td key={c} className="px-3 py-2">{cell}{c === 0 && errors?.[i] && <span className="mt-1 block text-xs text-red-600" role="alert">{errors[i]}</span>}</td>)}
                  {!disabled && (
                    <td className="px-2 py-2">
                      <button type="button" onClick={() => onRemove(i)} aria-label="Remove row" className="p-2 rounded-lg text-surface-400 hover:text-red-600 hover:bg-red-50">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        emptyText && <p className="text-sm text-surface-500">{emptyText}</p>
      )}
      {!disabled && (
        <Button variant="outline" size="sm" className="mt-3" onClick={onAdd}>
          <Plus className="w-4 h-4" /> {addLabel}
        </Button>
      )}
    </div>
  );
}
