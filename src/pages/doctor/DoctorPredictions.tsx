import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { Alert } from '../../components/ui/Alert';
import { format } from 'date-fns';
import { Brain, Plus, Eye, Save, CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react';

export function DoctorPredictions() {
  const { user } = useAuth();
  const doctorId = user?.userID;
  const queryClient = useQueryClient();

  const { data: patients, isLoading: patientsLoading } = useQuery({
    queryKey: ['doctor-patients', doctorId],
    queryFn: () => api.patients.list(),
    enabled: !!doctorId,
  });

  const [selectedPatientId, setSelectedPatientId] = useState<number | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const selectedRecordId = patients?.data?.data?.find(p => p.userID === selectedPatientId)?.recordID;

  const { data: predictions, isLoading } = useQuery({
    queryKey: ['doctor-predictions', selectedPatientId, page],
    queryFn: () => api.predictions.listByPatient(selectedRecordId!, false),
    enabled: !!selectedRecordId,
  });

  const runMutation = useMutation({
    mutationFn: (recordId: number) => {
      // Would need to get latest visit ID
      return api.predictions.run(recordId, 1);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-predictions', selectedPatientId] });
    },
  });

  const approveMutation = useMutation({
    mutationFn: (predictionId: number) => api.predictions.approve(predictionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-predictions', selectedPatientId] });
    },
  });

  const saveMutation = useMutation({
    mutationFn: (predictionId: number) => api.predictions.save(predictionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-predictions', selectedPatientId] });
    },
  });

  const patientList = patients?.data?.data || [];

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'low';
      case 'Moderate': return 'moderate';
      case 'High': return 'high';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'approved';
      case 'saved': return 'saved';
      case 'draft': return 'pending';
      default: return 'default';
    }
  };

  if (!selectedPatientId) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-surface-900">AI Predictions</h1>
            <p className="text-surface-600 mt-1">Generate and manage relapse risk predictions for your patients.</p>
          </div>
        </div>

        <Card className="p-8 text-center">
          <Brain className="w-16 h-16 text-primary-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-surface-900 mb-2">Select a Patient</h2>
          <p className="text-surface-600 mb-6 max-w-md mx-auto">
            Choose a patient from your panel to view their prediction history or run a new AI relapse risk prediction.
          </p>
          {patientsLoading ? (
            <div className="animate-pulse space-y-2 max-w-md mx-auto">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-12 bg-surface-200 rounded-xl" />
              ))}
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-3xl mx-auto">
              {patientList.map((patient) => (
                <button
                  key={patient.userID}
                  onClick={() => setSelectedPatientId(patient.userID)}
                  className="p-4 rounded-xl border border-surface-200 hover:border-primary-300 hover:bg-primary-50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                      <Brain className="w-5 h-5 text-primary-600" />
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">{patient.fullName}</p>
                      <p className="text-sm text-surface-500">ID: {patient.userID}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      </div>
    );
  }

  const patient = patientList.find(p => p.userID === selectedPatientId);
  // listByPatient returns ApiResponse<Prediction[]> (not paginated): paginate client-side
  const patientPredictions = predictions?.data || [];
  const totalPages = Math.max(1, Math.ceil(patientPredictions.length / pageSize));
  const allPredictions = patientPredictions.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setSelectedPatientId(null)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="font-display text-2xl font-bold text-surface-900">Predictions</h1>
            <p className="text-surface-600">{patient?.fullName} • ID: {patient?.userID}</p>
          </div>
        </div>
        <Button onClick={() => runMutation.mutate(selectedRecordId!)} disabled={runMutation.isPending}>
          <Plus className="w-4 h-4 mr-2" />
          Run Prediction
        </Button>
      </div>

      <Alert variant="info" className="text-sm">
        <Brain className="w-4 h-4 mr-2" />
        <strong>Clinical Decision Support:</strong> Predictions are decision-support estimates only. 
        Low risk ≠ no relapse; high risk ≠ relapse will occur. Always apply clinical judgment.
      </Alert>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : allPredictions.length === 0 ? (
          <div className="p-12 text-center">
            <Brain className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No predictions yet</h3>
            <p className="text-surface-500 mb-6">This patient doesn't have any prediction history.</p>
            <Button onClick={() => runMutation.mutate(selectedRecordId!)} disabled={runMutation.isPending}>
              <Plus className="w-4 h-4 mr-2" />
              Run First Prediction
            </Button>
          </div>
        ) : (
          <>
            <Table
              data={allPredictions}
              keyExtractor={(p) => p.predictionID}
              columns={[
                {
                  key: 'date',
                  header: 'Date',
                  render: (p) => format(new Date(p.predictionDate), 'MMM d, yyyy'),
                },
                {
                  key: 'risk12',
                  header: '12-Month Risk',
                  render: (p) => (
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-surface-900">{p.probability12Months}%</span>
                      <Badge variant={getRiskColor(p.riskLevel12Months) as any} size="sm">{p.riskLevel12Months}</Badge>
                    </div>
                  ),
                },
                {
                  key: 'risk24',
                  header: '24-Month Risk',
                  render: (p) => (
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-surface-900">{p.probability24Months}%</span>
                      <Badge variant={getRiskColor(p.riskLevel24Months) as any} size="sm">{p.riskLevel24Months}</Badge>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (p) => (
                    <Badge variant={getStatusColor(p.status) as any} dot>
                      {p.status.charAt(0).toUpperCase() + p.status.slice(1)}
                    </Badge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (p) => (
                    <div className="flex items-center gap-1">
                      <Link to={`/doctor/predictions/${p.predictionID}`}>
                        <Button variant="ghost" size="sm">
                          <Eye className="w-4 h-4" />
                        </Button>
                      </Link>
                      {p.status !== 'approved' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => approveMutation.mutate(p.predictionID)}
                          disabled={approveMutation.isPending}
                        >
                          <CheckCircle className="w-3.5 h-3.5 mr-1" />
                          Approve
                        </Button>
                      )}
                      {p.status === 'draft' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => saveMutation.mutate(p.predictionID)}
                          disabled={saveMutation.isPending}
                        >
                          <Save className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  ),
                },
              ]}
            />

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-surface-200">
                <p className="text-sm text-surface-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}