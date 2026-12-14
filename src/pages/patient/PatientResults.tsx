import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import type { Patient } from '../../types';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { format } from 'date-fns';
import { Brain, AlertTriangle, CheckCircle, Clock, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../utils/cn';

interface PredictionDisplay {
  predictionID: number;
  predictionDate: string;
  probability12Months: number;
  probability24Months: number;
  riskLevel12Months: string;
  riskLevel24Months: string;
  responsibleDoctor: string;
  estimatedTimeToRelapse?: string;
  explanation?: { factors: Array<{ name: string; kind: string; importance: number; direction?: string }> };
  recommendations: Array<{ text: string }>;
  dataUsed: { dataSnapshotDate: string };
  mriUsed: boolean;
  status: string;
}

export function PatientResults() {
  const { user } = useAuth();
  const recordId = (user as Patient | null)?.recordID;
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const { data: predictions, isLoading } = useQuery({
    queryKey: ['patient-predictions', recordId],
    queryFn: () => api.predictions.listByPatient(recordId!, true),
    enabled: !!recordId,
  });

  const riskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'low';
      case 'Moderate': return 'moderate';
      case 'High': return 'high';
      default: return 'default';
    }
  };

  const ringColor = (level: string) => {
    switch (level) {
      case 'Low': return 'stroke-green-500';
      case 'Moderate': return 'stroke-amber-500';
      case 'High': return 'stroke-red-500';
      default: return 'stroke-surface-400';
    }
  };

  const formatRisk = (level: string) => level.charAt(0).toUpperCase() + level.slice(1).toLowerCase();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">My Results</h1>
          <p className="text-surface-600 mt-1">View your approved relapse risk predictions.</p>
        </div>
        <Card className="p-6">
          <div className="animate-pulse space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-surface-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/4 bg-surface-200 rounded" />
                  <div className="h-8 w-full bg-surface-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  }

  const approvedPredictions = predictions?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">My Results</h1>
        <p className="text-surface-600 mt-1">
          {approvedPredictions.length > 0 
            ? `You have ${approvedPredictions.length} approved prediction${approvedPredictions.length > 1 ? 's' : ''}.`
            : 'No approved results yet.'
          }
        </p>
      </div>

      {approvedPredictions.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="w-16 h-16 rounded-full bg-surface-100 flex items-center justify-center mx-auto mb-4">
            <Brain className="w-8 h-8 text-surface-400" />
          </div>
          <h2 className="text-xl font-semibold text-surface-900 mb-2">No approved results yet</h2>
          <p className="text-surface-600 mb-6 max-w-md mx-auto">
            Your doctor will review and approve prediction results before they become visible here. 
            Once approved, you'll see your 12 and 24-month relapse risk estimates along with personalized follow-up recommendations.
          </p>
          <Alert variant="info" className="text-sm max-w-md mx-auto">
            <strong>Remember:</strong> These predictions are decision-support tools, not diagnoses. 
            Always discuss results with your healthcare provider.
          </Alert>
        </Card>
      ) : (
        <div className="space-y-4">
          {approvedPredictions.map((prediction) => {
            const pred = prediction as PredictionDisplay;
            const isExpanded = expandedId === pred.predictionID;
            
            return (
              <Card key={pred.predictionID} className="overflow-hidden">
                <div className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                        <Brain className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-surface-900">Relapse Risk Prediction</h3>
                        <p className="text-sm text-surface-500">
                          {format(new Date(pred.predictionDate), 'MMMM d, yyyy')} • By {pred.responsibleDoctor}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={riskColor(pred.riskLevel12Months)} dot className="text-sm">
                        12m: {formatRisk(pred.riskLevel12Months)}
                      </Badge>
                      <Badge variant={riskColor(pred.riskLevel24Months)} dot className="text-sm">
                        24m: {formatRisk(pred.riskLevel24Months)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setExpandedId(isExpanded ? null : pred.predictionID)}
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="bg-surface-50 px-6 pb-6 border-t border-surface-200">
                  <div className="grid md:grid-cols-2 gap-6 pt-4">
                    <div className="p-5 rounded-xl bg-white border border-surface-200 flex flex-col items-center gap-3">
                      <p className="text-sm text-surface-500">12-Month Relapse Risk</p>
                      <ProgressRing value={pred.probability12Months} size={144} strokeWidth={14} color={ringColor(pred.riskLevel12Months)} />
                      <Badge variant={riskColor(pred.riskLevel12Months)} dot>
                        {formatRisk(pred.riskLevel12Months)}
                      </Badge>
                    </div>
                    <div className="p-5 rounded-xl bg-white border border-surface-200 flex flex-col items-center gap-3">
                      <p className="text-sm text-surface-500">24-Month Relapse Risk</p>
                      <ProgressRing value={pred.probability24Months} size={144} strokeWidth={14} color={ringColor(pred.riskLevel24Months)} />
                      <Badge variant={riskColor(pred.riskLevel24Months)} dot>
                        {formatRisk(pred.riskLevel24Months)}
                      </Badge>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="space-y-6 mt-6 pt-6 border-t border-surface-200">
                      <Alert variant="info" className="text-sm">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        <strong>Important:</strong> This is a decision-support estimate, not a diagnosis. 
                        Low risk does not guarantee relapse-free; high risk does not confirm relapse will occur. 
                        Clinical review required. Discuss with your doctor.
                      </Alert>

                      <div>
                        <h4 className="font-medium text-surface-900 mb-3">Data Used</h4>
                        <div className="grid sm:grid-cols-3 gap-4 text-sm">
                          <div className="p-3 rounded-lg bg-white border border-surface-200">
                            <p className="text-surface-500">Clinical History</p>
                            <p className="font-medium text-surface-900">Included</p>
                          </div>
                          <div className="p-3 rounded-lg bg-white border border-surface-200">
                            <p className="text-surface-500">MRI Data</p>
                            <p className="font-medium text-surface-900">{pred.mriUsed ? 'Included' : 'Not available'}</p>
                          </div>
                          <div className="p-3 rounded-lg bg-white border border-surface-200">
                            <p className="text-surface-500">Last Updated</p>
                            <p className="font-medium text-surface-900">{format(new Date(pred.dataUsed.dataSnapshotDate), 'MMM d, yyyy')}</p>
                          </div>
                        </div>
                      </div>

                      {pred.estimatedTimeToRelapse && (
                        <div>
                          <h4 className="font-medium text-surface-900 mb-2">Estimated Time to Next Relapse</h4>
                          <div className="p-3 rounded-lg bg-white border border-surface-200 flex items-center gap-2">
                            <Clock className="w-5 h-5 text-primary-500" />
                            <span className="font-medium text-surface-900">{pred.estimatedTimeToRelapse}</span>
                          </div>
                        </div>
                      )}

                      {pred.explanation?.factors?.length && (
                        <div>
                          <h4 className="font-medium text-surface-900">Influential Factors</h4>
                          <p className="text-sm text-surface-500 mt-1 mb-3">
                            Each circle shows how much the factor contributed to this prediction, not a relapse risk.
                          </p>
                          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                            {pred.explanation.factors.slice(0, 5).map((factor, index) => {
                              const increases = factor.direction === 'increases';
                              return (
                                <div key={index} className="p-4 rounded-lg bg-white border border-surface-200 flex flex-col items-center gap-2 text-center">
                                  <ProgressRing
                                    value={factor.importance * 100}
                                    size={88}
                                    strokeWidth={9}
                                    color={increases ? 'stroke-red-500' : 'stroke-green-500'}
                                  />
                                  <span className="text-sm font-medium text-surface-900">{factor.name}</span>
                                  <span className={cn('mt-auto text-xs font-medium', increases ? 'text-red-700' : 'text-green-700')}>
                                    {increases ? 'Raises risk' : 'Lowers risk'}
                                  </span>
                                  <Badge variant="default" size="sm">{factor.kind}</Badge>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {pred.recommendations?.length && (
                        <div>
                          <h4 className="font-medium text-surface-900 mb-3">Follow-up Recommendations</h4>
                          <div className="space-y-2">
                            {pred.recommendations.map((rec, index) => (
                              <div key={index} className="p-3 rounded-lg bg-white border border-surface-200 flex items-start gap-3">
                                <CheckCircle className="w-5 h-5 text-primary-500 flex-shrink-0 mt-0.5" />
                                <p className="text-sm text-surface-700">{rec.text}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <Alert variant="info" className="text-sm">
                        <FileText className="w-4 h-4 mr-2" />
                        These recommendations are for discussion with your doctor. They do not replace professional medical advice.
                      </Alert>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}