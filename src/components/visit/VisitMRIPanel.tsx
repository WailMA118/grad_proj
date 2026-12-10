import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Upload, GitCompare, Sparkles, FileImage, Save, Info, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { api } from '../../services/api/client';
import type { MRIStudy, MRILesionFinding, MRIRegion, MRISequence, MRIAIAnalysis, MRIAIPrediction } from '../../types';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Alert } from '../ui/Alert';
import { cn } from '../../utils/cn';
import { fieldCls, smallFieldCls, labelCls, humanize } from './formStyles';

const REGIONS: MRIRegion[] = ['brain', 'spine', 'orbits', 'whole_body'];
const SEQUENCES: MRISequence[] = ['t1', 't2', 'flair', 'dwi', 'gd_t1', 'other'];
const MRI_SEQUENCES_BY_REGION: Record<MRIRegion, MRISequence[]> = {
  brain: ['t2', 'flair', 'gd_t1'],
  spine: ['t2', 'gd_t1'],
  orbits: ['t2', 'gd_t1'],
  whole_body: ['t2', 'flair', 'gd_t1'],
};
const seqLabel = (s: MRISequence) => (s === 'gd_t1' ? 'Gd-T1' : s.toUpperCase());

interface Props {
  /** CLINICAL_VISIT.id of the saved visit; null until the visit is saved. */
  visitID: number | null;
  recordID: number | null;
  doctorID: number;
}

type AIResult = { analysis: MRIAIAnalysis; predictions: MRIAIPrediction[] };

/**
 * MRI workspace of a visit: upload an MRI_STUDY, record MRI_LESION_FINDING rows,
 * compare with an earlier study, and run the imaging model (MRI_AI_ANALYSIS → MRI_AI_PREDICTION).
 */
export function VisitMRIPanel({ visitID, recordID, doctorID }: Props) {
  const disabled = visitID == null;

  // --- upload ---
  const [file, setFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [studyDate, setStudyDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [region, setRegion] = useState<MRIRegion>('brain');
  const [scannerType, setScannerType] = useState('');
  const [fieldStrength, setFieldStrength] = useState('3T');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const [studies, setStudies] = useState<MRIStudy[]>([]);
  const [activeID, setActiveID] = useState<number | null>(null);
  const active = studies.find(s => s.id === activeID) ?? null;

  // --- findings (per uploaded study) ---
  const [findings, setFindings] = useState<Record<number, MRILesionFinding[]>>({});
  const [findingsSaved, setFindingsSaved] = useState<Record<number, boolean>>({});
  const [savingFindings, setSavingFindings] = useState(false);

  // --- compare ---
  const [priorID, setPriorID] = useState<number | ''>('');
  const { data: priorStudies } = useQuery({
    queryKey: ['mri', 'record', recordID],
    queryFn: () => api.mri.listByRecord(recordID as number),
    enabled: recordID != null,
  });
  const prior = priorStudies?.data?.find(s => s.id === priorID) ?? null;
  const { data: priorFindings, isLoading: priorLoading } = useQuery({
    queryKey: ['mri-findings', prior?.id],
    queryFn: () => api.mri.lesionFindings(prior as MRIStudy),
    enabled: !!prior,
  });

  // --- AI analysis ---
  const [aiSequence, setAiSequence] = useState<MRISequence>('flair');
  const [aiRunning, setAiRunning] = useState(false);
  const [aiResults, setAiResults] = useState<Record<number, AIResult[]>>({});

  const handleUpload = async () => {
    if (!file || visitID == null) return;
    setUploadError('');
    setUploading(true);
    try {
      const res = await api.mri.upload(visitID, file, { studyDate, region, scannerType: scannerType || 'Unknown', fieldStrength });
      if (!res.data) throw new Error(res.error || 'Upload failed');
      const study = res.data;
      setStudies(prev => [...prev, study]);
      setActiveID(study.id);
      setFindings(prev => ({
        ...prev,
        [study.id]: (MRI_SEQUENCES_BY_REGION[study.region] ?? ['t2']).map((sequence, i) => ({
          id: study.id * 100 + i, studyID: study.id, sequence, lesionCount: 0, lesionVolume: 0, readBy: doctorID,
        })),
      }));
      setAiSequence((MRI_SEQUENCES_BY_REGION[study.region] ?? ['t2'])[0]);
      const sameRegion = priorStudies?.data?.filter(s => s.region === study.region) ?? [];
      setPriorID(sameRegion.length ? sameRegion[sameRegion.length - 1].id : '');
      setFile(null);
      setFileInputKey(k => k + 1);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const updateFinding = (i: number, patch: Partial<MRILesionFinding>) => {
    if (!active) return;
    setFindings(prev => ({ ...prev, [active.id]: prev[active.id].map((f, j) => (j === i ? { ...f, ...patch } : f)) }));
    setFindingsSaved(prev => ({ ...prev, [active.id]: false }));
  };

  const addFindingRow = () => {
    if (!active) return;
    const rows = findings[active.id] ?? [];
    const used = new Set(rows.map(r => r.sequence));
    const next = SEQUENCES.find(s => !used.has(s)) ?? 'other';
    setFindings(prev => ({
      ...prev,
      [active.id]: [...rows, { id: Date.now(), studyID: active.id, sequence: next, lesionCount: 0, lesionVolume: 0, readBy: doctorID }],
    }));
  };

  const saveFindings = async () => {
    if (!active) return;
    setSavingFindings(true);
    await api.mri.saveLesionFindings(findings[active.id] ?? []);
    setFindingsSaved(prev => ({ ...prev, [active.id]: true }));
    setSavingFindings(false);
  };

  const runAI = async () => {
    if (!active) return;
    setAiRunning(true);
    const res = await api.mri.analyze(active.id, aiSequence);
    if (res.data) {
      const result = res.data;
      setAiResults(prev => ({
        ...prev,
        [active.id]: [result, ...(prev[active.id] ?? []).filter(r => r.analysis.sequence !== aiSequence)],
      }));
    }
    setAiRunning(false);
  };

  const currentFindings = active ? findings[active.id] ?? [] : [];
  const compareRows = (() => {
    if (!active || !priorFindings?.data) return [];
    const seqs = Array.from(new Set([...priorFindings.data.map(f => f.sequence), ...currentFindings.map(f => f.sequence)]));
    return seqs.map(sequence => {
      const before = priorFindings.data!.find(f => f.sequence === sequence);
      const now = currentFindings.find(f => f.sequence === sequence);
      return { sequence, before, now };
    });
  })();

  if (disabled) {
    return (
      <Card className="p-6">
        <SectionTitle icon={FileImage} title="MRI & AI imaging" />
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-surface-50 border border-dashed border-surface-300 p-5 text-surface-600">
          <Info className="w-5 h-5 mt-0.5 flex-shrink-0 text-primary-600" />
          <p className="text-sm">
            <span className="font-semibold text-surface-900">Save the visit first.</span>{' '}
            MRI studies are attached to a clinical visit, so uploading, comparing and AI analysis open once this visit is saved.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 space-y-8">
      <SectionTitle icon={FileImage} title="MRI & AI imaging" subtitle="Upload a study, record the lesion read, compare with an earlier scan and run the imaging model." />

      {/* 1. Upload */}
      <div>
        <h3 className="text-sm font-semibold text-primary-800 mb-3 flex items-center gap-2">
          <Upload className="w-4 h-4" /> 1 · Upload MRI study
        </h3>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="col-span-full">
            <label htmlFor="mri-file" className={labelCls}>DICOM / NIfTI file</label>
            <input
              key={fileInputKey}
              id="mri-file"
              type="file"
              accept=".dcm,.zip,.nii,.gz"
              onChange={e => setFile(e.target.files?.[0] ?? null)}
              className="block w-full text-sm text-surface-600 file:mr-3 file:px-4 file:py-2.5 file:rounded-xl file:border-0 file:bg-primary-50 file:text-primary-700 file:font-semibold hover:file:bg-primary-100 cursor-pointer"
            />
            <p className="mt-1 text-xs text-surface-500">.dcm, .zip of a DICOM series, .nii or .nii.gz</p>
          </div>
          <div>
            <label htmlFor="mri-date" className={labelCls}>Study date</label>
            <input id="mri-date" type="date" value={studyDate} onChange={e => setStudyDate(e.target.value)} className={fieldCls} />
          </div>
          <div>
            <label htmlFor="mri-region" className={labelCls}>Region</label>
            <select id="mri-region" value={region} onChange={e => setRegion(e.target.value as MRIRegion)} className={fieldCls}>
              {REGIONS.map(r => <option key={r} value={r}>{humanize(r)}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="mri-scanner" className={labelCls}>Scanner</label>
            <input id="mri-scanner" value={scannerType} onChange={e => setScannerType(e.target.value)} placeholder="e.g. Siemens Prisma" className={fieldCls} />
          </div>
          <div>
            <label htmlFor="mri-field" className={labelCls}>Field strength</label>
            <select id="mri-field" value={fieldStrength} onChange={e => setFieldStrength(e.target.value)} className={fieldCls}>
              <option>1.5T</option><option>3T</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Button onClick={handleUpload} loading={uploading} disabled={!file || uploading}>
            <Upload className="w-4 h-4" /> Upload study
          </Button>
          {!file && <span className="text-xs text-surface-500">Choose a file to enable upload.</span>}
        </div>
        {uploadError && <Alert variant="danger" className="mt-3">{uploadError}</Alert>}

        {studies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Studies of this visit">
            {studies.map(s => (
              <button
                key={s.id}
                role="tab"
                aria-selected={s.id === activeID}
                onClick={() => setActiveID(s.id)}
                className={cn(
                  'px-3 py-2 rounded-xl border text-sm text-left transition-colors',
                  s.id === activeID ? 'border-primary-500 bg-primary-50 text-primary-800' : 'border-surface-200 hover:bg-surface-50',
                )}
              >
                <span className="font-semibold">{humanize(s.region)}</span> · {format(new Date(s.studyDate), 'MMM d, yyyy')}
                <span className="block text-xs text-surface-500">{s.scannerType} · {s.fieldStrength}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {active && (
        <>
          {/* 2. Lesion read */}
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-primary-800">2 · Lesion findings (doctor's read)</h3>
              {findingsSaved[active.id] && <Badge variant="success" dot>Saved</Badge>}
            </div>
            <div className="overflow-x-auto rounded-xl border border-surface-200">
              <table className="w-full text-sm">
                <thead className="bg-surface-50 text-surface-600">
                  <tr>
                    <th className="text-left font-semibold px-3 py-2">Sequence</th>
                    <th className="text-left font-semibold px-3 py-2">Lesion count</th>
                    <th className="text-left font-semibold px-3 py-2">Lesion volume (mL)</th>
                  </tr>
                </thead>
                <tbody>
                  {currentFindings.map((f, i) => (
                    <tr key={f.id} className="border-t border-surface-100">
                      <td className="px-3 py-2">
                        <select aria-label="Sequence" value={f.sequence} onChange={e => updateFinding(i, { sequence: e.target.value as MRISequence })} className={smallFieldCls}>
                          {SEQUENCES.map(s => <option key={s} value={s}>{seqLabel(s)}</option>)}
                        </select>
                      </td>
                      <td className="px-3 py-2">
                        <input aria-label="Lesion count" type="number" min={0} value={f.lesionCount} onChange={e => updateFinding(i, { lesionCount: Math.max(0, Number(e.target.value)) })} className={smallFieldCls} />
                      </td>
                      <td className="px-3 py-2">
                        <input aria-label="Lesion volume" type="number" min={0} step={0.01} value={f.lesionVolume} onChange={e => updateFinding(i, { lesionVolume: Math.max(0, Number(e.target.value)) })} className={smallFieldCls} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex gap-2">
              <Button variant="ghost" size="sm" onClick={addFindingRow}>+ Add sequence</Button>
              <Button variant="outline" size="sm" onClick={saveFindings} loading={savingFindings}>
                <Save className="w-4 h-4" /> Save findings
              </Button>
            </div>
          </div>

          {/* 3. Compare */}
          <div>
            <h3 className="text-sm font-semibold text-primary-800 mb-3 flex items-center gap-2">
              <GitCompare className="w-4 h-4" /> 3 · Compare with an earlier study
            </h3>
            {(priorStudies?.data?.length ?? 0) === 0 ? (
              <p className="text-sm text-surface-500">No earlier MRI studies in this patient's record.</p>
            ) : (
              <>
                <select
                  aria-label="Earlier study"
                  value={priorID}
                  onChange={e => setPriorID(e.target.value ? Number(e.target.value) : '')}
                  className={cn(fieldCls, 'max-w-md')}
                >
                  <option value="">Choose an earlier study…</option>
                  {priorStudies!.data!.map(s => (
                    <option key={s.id} value={s.id}>
                      {humanize(s.region)} · {format(new Date(s.studyDate), 'MMM d, yyyy')} · {s.scannerType}
                    </option>
                  ))}
                </select>
                {prior && (
                  <div className="mt-4">
                    {prior.region !== active.region && (
                      <Alert variant="warning" className="mb-3">
                        Different regions ({humanize(prior.region)} vs {humanize(active.region)}): counts are not directly comparable.
                      </Alert>
                    )}
                    {priorLoading ? (
                      <p className="text-sm text-surface-500">Loading earlier findings…</p>
                    ) : (
                      <div className="overflow-x-auto rounded-xl border border-surface-200">
                        <table className="w-full text-sm">
                          <thead className="bg-surface-50 text-surface-600">
                            <tr>
                              <th className="text-left font-semibold px-3 py-2">Sequence</th>
                              <th className="text-left font-semibold px-3 py-2">{format(new Date(prior.studyDate), 'MMM d, yyyy')}</th>
                              <th className="text-left font-semibold px-3 py-2">{format(new Date(active.studyDate), 'MMM d, yyyy')} (this visit)</th>
                              <th className="text-left font-semibold px-3 py-2">Change</th>
                            </tr>
                          </thead>
                          <tbody>
                            {compareRows.map(({ sequence, before, now }) => {
                              const d = before && now ? now.lesionCount - before.lesionCount : null;
                              return (
                                <tr key={sequence} className="border-t border-surface-100">
                                  <td className="px-3 py-2 font-medium">{seqLabel(sequence)}</td>
                                  <td className="px-3 py-2">{before ? `${before.lesionCount} · ${before.lesionVolume} mL` : '—'}</td>
                                  <td className="px-3 py-2">{now ? `${now.lesionCount} · ${now.lesionVolume} mL` : '—'}</td>
                                  <td className="px-3 py-2">
                                    {d == null ? <span className="text-surface-400">n/a</span> : d > 0 ? (
                                      <span className="inline-flex items-center gap-1 text-red-700 font-semibold"><ArrowUp className="w-4 h-4" />{d} new</span>
                                    ) : d < 0 ? (
                                      <span className="inline-flex items-center gap-1 text-green-700 font-semibold"><ArrowDown className="w-4 h-4" />{-d} fewer</span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-surface-500"><Minus className="w-4 h-4" />No change</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {!findingsSaved[active.id] && (
                      <p className="mt-2 text-xs text-surface-500">Counts for this visit come from the findings above (not yet saved).</p>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* 4. AI analysis */}
          <div>
            <h3 className="text-sm font-semibold text-primary-800 mb-3 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> 4 · AI imaging features
            </h3>
            <div className="flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="ai-seq" className={labelCls}>Sequence</label>
                <select id="ai-seq" value={aiSequence} onChange={e => setAiSequence(e.target.value as MRISequence)} className={cn(fieldCls, 'w-44')}>
                  {SEQUENCES.map(s => <option key={s} value={s}>{seqLabel(s)}</option>)}
                </select>
              </div>
              <Button onClick={runAI} loading={aiRunning}>
                <Sparkles className="w-4 h-4" /> {aiRunning ? 'Analyzing…' : 'Run AI analysis'}
              </Button>
            </div>

            {(aiResults[active.id] ?? []).map(({ analysis, predictions }) => (
              <div key={analysis.id} className="mt-4 rounded-xl border border-brand-line bg-brand-nav p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <p className="text-sm font-semibold text-brand-navy">
                    {seqLabel(analysis.sequence)} · {analysis.modelVersion}
                  </p>
                  <span className="text-xs text-surface-500">{format(new Date(analysis.createdAt), 'MMM d, yyyy HH:mm')}</span>
                </div>
                <ul className="space-y-2.5">
                  {predictions.map(p => (
                    <li key={p.id}>
                      <div className="flex justify-between text-sm">
                        <span className="text-surface-800">{p.target}</span>
                        <span className="font-semibold text-surface-900 tabular-nums">
                          {(p.score * 100).toFixed(0)}%
                          <span className="ml-2 text-xs font-normal text-surface-500">confidence {(p.confidence * 100).toFixed(0)}%</span>
                        </span>
                      </div>
                      <div className="mt-1 h-2 rounded-full bg-white overflow-hidden" aria-hidden="true">
                        <div className="h-full rounded-full bg-[linear-gradient(90deg,#1D4ED8,#7C3AED)]" style={{ width: `${p.score * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-surface-600">
                  Model scores are decision support only and carry uncertainty. Confirm against the images and your own read before using them clinically.
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </Card>
  );
}

export function SectionTitle({ icon: Icon, title, subtitle }: { icon: React.ComponentType<{ className?: string }>; title: string; subtitle?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-xl bg-primary-100 text-primary-700 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <h2 className="text-lg font-semibold text-brand-navy">{title}</h2>
        {subtitle && <p className="text-sm text-surface-500">{subtitle}</p>}
      </div>
    </div>
  );
}
