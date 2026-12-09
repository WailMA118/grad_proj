import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { format } from 'date-fns';
import { Calendar, Plus, ArrowRight } from 'lucide-react';

export function PatientAppointments() {
  const { user } = useAuth();
  const patientId = user?.userID;

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['patient-appointments', patientId],
    queryFn: () => api.appointments.list(patientId),
    enabled: !!patientId,
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'booked': return 'low';
      case 'completed': return 'default';
      case 'cancelled': return 'high';
      case 'modified': return 'moderate';
      default: return 'default';
    }
  };

  const allAppointments = appointments?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">My Appointments</h1>
          <p className="text-surface-600 mt-1">View and manage your upcoming and past appointments.</p>
        </div>
        <Link to="/patient/appointments/book">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Book Appointment
          </Button>
        </Link>
      </div>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : allAppointments.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No appointments yet</h3>
            <p className="text-surface-500 mb-6">You haven't booked any appointments yet.</p>
            <Link to="/patient/appointments/book">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Book Your First Appointment
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <Table
              data={allAppointments}
              keyExtractor={(apt) => apt.appointmentID}
              columns={[
                {
                  key: 'date',
                  header: 'Date & Time',
                  render: (apt) => (
                    <div>
                      <p className="font-medium text-surface-900">{format(new Date(apt.appointmentDate), 'MMM d, yyyy')}</p>
                      <p className="text-sm text-surface-500">{format(new Date(apt.appointmentDate), 'h:mm a')}</p>
                    </div>
                  ),
                },
                {
                  key: 'type',
                  header: 'Type',
                  render: () => 'Neurology Follow-up',
                },
                {
                  key: 'doctor',
                  header: 'Doctor',
                  render: (apt) => (
                    <p className="text-surface-900">Dr. Sarah Mitchell</p>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (apt) => (
                    <Badge variant={getStatusVariant(apt.status) as any} dot>
                      {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                    </Badge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (apt) => (
                    <div className="flex items-center gap-2">
                      {apt.status === 'booked' && (
                        <Button variant="ghost" size="sm">Reschedule</Button>
                      )}
                      <Button variant="outline" size="sm">Details</Button>
                    </div>
                  ),
                },
              ]}
            />
          </>
        )}
      </Card>
    </div>
  );
}