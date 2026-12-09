import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { format } from 'date-fns';
import { Users, Calendar, FileText, Plus, Clock, Brain, AlertTriangle } from 'lucide-react';

export function SecretaryDashboard() {
  const { data: patients, isLoading: patientsLoading } = useQuery({
    queryKey: ['secretary-patients'],
    queryFn: () => api.patients.list(1, 10),
  });

  const { data: appointments, isLoading: appointmentsLoading } = useQuery({
    queryKey: ['secretary-appointments'],
    queryFn: () => api.appointments.list(),
  });

  const { data: tests, isLoading: testsLoading } = useQuery({
    queryKey: ['secretary-tests'],
    queryFn: () => api.tests.listByPatient(1), // This would need a different endpoint
  });

  const today = new Date();
  const todayAppointments = appointments?.data?.filter(a => 
    format(new Date(a.appointmentDate), 'yyyy-MM-dd') === format(today, 'yyyy-MM-dd')
  ).slice(0, 5) || [];

  const pendingTests = tests?.data?.filter(t => t.status === 'requested').slice(0, 5) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'booked': return 'low';
      case 'completed': return 'default';
      case 'cancelled': return 'high';
      case 'modified': return 'moderate';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">Secretary Dashboard</h1>
        <p className="text-surface-600 mt-1">Manage patients, appointments, and clinic operations.</p>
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
              <p className="text-sm text-surface-500">Total Patients</p>
            </div>
          </div>
          <Link to="/secretary/patients" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            View all <span className="ml-1">→</span>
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
          <Link to="/secretary/appointments" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            View all <span className="ml-1">→</span>
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <FileText className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">{pendingTests.length}</p>
              <p className="text-sm text-surface-500">Pending Test Results</p>
            </div>
          </div>
          <Link to="/secretary/test-results" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            View all <span className="ml-1">→</span>
          </Link>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Plus className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">—</p>
              <p className="text-sm text-surface-500">New Patients This Month</p>
            </div>
          </div>
          <Link to="/secretary/patients/new" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            Add patient <span className="ml-1">→</span>
          </Link>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900">Today's Appointments</h2>
            <Link to="/secretary/appointments" className="text-sm font-medium text-primary-600 hover:text-primary-700">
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
                    to="/secretary/appointments"
                    className="flex items-center justify-between p-4 rounded-xl border border-surface-200 hover:bg-surface-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-surface-900">Patient #{apt.patientID}</p>
                        <p className="text-sm text-surface-500">
                          {format(new Date(apt.appointmentDate), 'h:mm a')} • Dr. Sarah Mitchell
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
            <h2 className="text-lg font-semibold text-surface-900">Pending Test Results</h2>
            <Link to="/secretary/test-results" className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View all
            </Link>
          </div>
          <div className="p-6">
            {testsLoading ? (
              <TableSkeleton rows={5} columns={4} />
            ) : pendingTests.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                <p className="text-surface-600">No pending test results</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingTests.map((test) => (
                  <Link
                    key={test.testID}
                    to="/secretary/test-results"
                    className="flex items-center justify-between p-4 rounded-xl border border-surface-200 hover:bg-surface-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="font-medium text-surface-900">{test.testName}</p>
                        <p className="text-sm text-surface-500">
                          Patient #{test.testID} • Requested {format(new Date(test.requestDate), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                    <Badge variant="pending" dot>Pending</Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-6 border-b border-surface-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-surface-900">Recent Patients</h2>
          <Link to="/secretary/patients" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View all
          </Link>
        </div>
        <div className="p-6">
          {patientsLoading ? (
            <TableSkeleton rows={5} columns={5} />
          ) : (
            <Table
              data={patients?.data?.data || []}
              keyExtractor={(p) => p.userID}
              columns={[
                {
                  key: 'name',
                  header: 'Patient',
                  render: (p) => (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm font-medium text-primary-600">
                        {p.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-surface-900">{p.fullName}</p>
                        <p className="text-sm text-surface-500">ID: {p.userID}</p>
                      </div>
                    </div>
                  ),
                },
                {
                  key: 'email',
                  header: 'Contact',
                  render: (p) => <p className="text-surface-700">{p.email}</p>,
                },
                {
                  key: 'dob',
                  header: 'DOB',
                  render: (p) => <p className="text-surface-700">{(p as any).dateOfBirth}</p>,
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (p) => (
                    <Badge variant={(p as any).isActive ? 'low' : 'high'} dot>
                      {(p as any).isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (p) => (
                    <div className="flex items-center gap-1">
                      <Link to={`/secretary/patients/${p.userID}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                    </div>
                  ),
                },
              ]}
            />
          )}
        </div>
      </Card>
    </div>
  );
}