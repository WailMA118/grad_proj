import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { format } from 'date-fns';
import { Users, Calendar, FileText, Brain, FlaskConical, AlertTriangle, Clock, Plus } from 'lucide-react';

export function DoctorDashboard() {
  const { user } = useAuth();
  const doctorId = user?.userID;

  const { data: patients, isLoading: patientsLoading } = useQuery({
    queryKey: ['doctor-patients', doctorId],
    queryFn: () => api.patients.list(),
  });

  const { data: appointments, isLoading: appointmentsLoading } = useQuery({
    queryKey: ['doctor-appointments', doctorId],
    queryFn: () => api.appointments.list(undefined, doctorId),
  });

  const { data: tests, isLoading: testsLoading } = useQuery({
    queryKey: ['doctor-tests', doctorId],
    queryFn: () => api.tests.listByPatient(1),
  });

  const { data: predictions, isLoading: predictionsLoading } = useQuery({
    queryKey: ['doctor-predictions', doctorId],
    queryFn: () => api.predictions.listByPatient(1),
  });

  const today = new Date();
  const todayAppointments = appointments?.data?.filter(a => 
    format(new Date(a.appointmentDate), 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
  ).slice(0, 5) || [];

  const pendingTests = tests?.data?.filter(t => t.status === 'requested' || t.status === 'result_available').slice(0, 5) || [];

  const pendingValidation = patients?.data?.data?.filter(p => {
    // In real app, check if record needs validation
    return false;
  }).slice(0, 3) || [];

  const recentPredictions = predictions?.data?.slice(0, 3) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'booked': return 'low';
      case 'completed': return 'default';
      case 'cancelled': return 'high';
      default: return 'default';
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'Low': return 'low';
      case 'Moderate': return 'moderate';
      case 'High': return 'high';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">
          Dr. {user?.lastName || 'Dashboard'}
        </h1>
        <p className="text-surface-600 mt-1">Clinical overview and pending actions.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">
                {patients?.data?.total || '—'}
              </p>
              <p className="text-sm text-surface-500">My Patients</p>
            </div>
          </div>
          <Link to="/doctor/patients" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">{todayAppointments.length}</p>
              <p className="text-sm text-surface-500">Today's Appointments</p>
            </div>
          </div>
          <Link to="/doctor/appointments" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            View schedule
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <FlaskConical className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">{pendingTests.length}</p>
              <p className="text-sm text-surface-500">Tests Awaiting Results</p>
            </div>
          </div>
          <Link to="/doctor/tests" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            Review
          </Link>
        </Card>

        <Card className="p-5 border-l-4 border-amber-500">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">{pendingValidation.length}</p>
              <p className="text-sm text-surface-500">Records to Validate</p>
            </div>
          </div>
          <Link to="/doctor/patients" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            Review
          </Link>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900">Today's Appointments</h2>
            <Link to="/doctor/appointments" className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View all
            </Link>
          </div>
          <div className="p-6">
            {appointmentsLoading ? (
              <TableSkeleton rows={5} columns={4} />
            ) : todayAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                <p className="text-surface-600">No appointments scheduled for today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppointments.map((apt) => (
                  <Link
                    key={apt.appointmentID}
                    to={`/doctor/patients/${apt.patientID}`}
                    className="flex items-center justify-between p-4 rounded-xl border border-surface-200 hover:bg-surface-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-surface-900">Patient #{apt.patientID}</p>
                        <p className="text-sm text-surface-500">
                          {format(new Date(apt.appointmentDate), 'h:mm a')} • Follow-up
                        </p>
                      </div>
                    </div>
                    <Badge variant={getStatusColor(apt.status) as any} dot>
                      {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900">Recent Predictions</h2>
            <Link to="/doctor/predictions" className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View all
            </Link>
          </div>
          <div className="p-6">
            {predictionsLoading ? (
              <TableSkeleton rows={3} columns={4} />
            ) : recentPredictions.length === 0 ? (
              <div className="text-center py-8">
                <Brain className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                <p className="text-surface-600">No recent predictions</p>
                <Link to="/doctor/patients" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
                  Run prediction <span className="ml-1">→</span>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPredictions.map((pred) => (
                  <Link
                    key={pred.predictionID}
                    to="/doctor/predictions"
                    className="flex items-center justify-between p-4 rounded-xl border border-surface-200 hover:bg-surface-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                        <Brain className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-surface-900">Patient #{pred.recordID}</p>
                        <p className="text-sm text-surface-500">
                          {format(new Date(pred.predictionDate), 'MMM d, yyyy')} • {pred.status}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getRiskColor(pred.riskLevel12Months) as any} size="sm">
                        12m: {pred.riskLevel12Months}
                      </Badge>
                      <Badge variant={getRiskColor(pred.riskLevel24Months) as any} size="sm">
                        24m: {pred.riskLevel24Months}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-6 border-b border-surface-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-surface-900">Tests Awaiting Results</h2>
          <Link to="/doctor/tests" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>
        <div className="p-6">
          {testsLoading ? (
            <TableSkeleton rows={5} columns={4} />
          ) : pendingTests.length === 0 ? (
            <div className="text-center py-8">
              <FlaskConical className="w-12 h-12 text-surface-300 mx-auto mb-3" />
              <p className="text-surface-600">No tests awaiting results</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingTests.map((test) => (
                <Link
                  key={test.testID}
                  to="/doctor/tests"
                  className="flex items-center justify-between p-4 rounded-xl border border-surface-200 hover:bg-surface-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                      <FlaskConical className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">{test.testName}</p>
                      <p className="text-sm text-surface-500">
                        Patient #{test.testID} • {test.status.replace('_', ' ')}
                      </p>
                    </div>
                  </div>
                  <Badge variant={test.status === 'result_available' ? 'low' : 'pending'} dot>
                    {test.status.replace('_', ' ')}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}