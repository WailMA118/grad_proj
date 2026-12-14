import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import type { Patient } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Alert } from '../../components/ui/Alert';
import { CardSkeleton } from '../../components/ui/Table';
import { format } from 'date-fns';
import { cn } from '../../utils/cn';
import {
  Calendar,
  Bell,
  Brain,
  FolderOpen,
  ArrowRight,
  Clock,
  AlertTriangle,
} from 'lucide-react';

export function PatientDashboard() {
  const { user } = useAuth();
  const patientId = user?.userID;
  const recordId = (user as Patient | null)?.recordID;

  const { data: appointments, isLoading: appointmentsLoading } = useQuery({
    queryKey: ['patient-appointments', patientId],
    queryFn: () => api.appointments.list(patientId),
    enabled: !!patientId,
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery({
    queryKey: ['patient-notifications', patientId],
    queryFn: () => api.notifications.listByUser(patientId!),
    enabled: !!patientId,
  });

  const { data: predictions, isLoading: predictionsLoading } = useQuery({
    queryKey: ['patient-predictions', recordId],
    queryFn: () => api.predictions.listByPatient(recordId!, true),
    enabled: !!recordId,
  });

  const upcomingAppointments = appointments?.data
    ?.filter(a => a.status === 'booked' || a.status === 'modified')
    .sort((a, b) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())
    .slice(0, 3) || [];

  const unreadNotifications = notifications?.data?.filter(n => n.status === 'unread').length || 0;
  const latestPrediction = predictions?.data?.at(-1); // the API returns oldest first

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'booked': return 'low';
      case 'completed': return 'default';
      case 'cancelled': return 'high';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">
            Welcome back, {user?.firstName || user?.fullName?.split(' ')[0]}
          </h1>
          <p className="text-surface-600 mt-1">Here's an overview of your MOGAD care.</p>
        </div>
        <div className="flex gap-3">
          <Link to="/patient/appointments/book">
            <Button size="sm">
              <Calendar className="w-4 h-4 mr-2" />
              Book Appointment
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">
                {upcomingAppointments.length > 0 ? upcomingAppointments.length : '—'}
              </p>
              <p className="text-sm text-surface-500">Upcoming Appointments</p>
            </div>
          </div>
          {upcomingAppointments.length > 0 && (
            <Link to="/patient/appointments" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
              <Brain className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">
                {latestPrediction ? 'Available' : '—'}
              </p>
              <p className="text-sm text-surface-500">Latest Prediction</p>
            </div>
          </div>
          {latestPrediction && (
            <Link to="/patient/results" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
              View results <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center">
              <Bell className="w-6 h-6 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">{unreadNotifications > 0 ? unreadNotifications : '—'}</p>
              <p className="text-sm text-surface-500">Unread Notifications</p>
            </div>
          </div>
          {unreadNotifications > 0 && (
            <Link to="/patient/notifications" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
              View all <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          )}
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
              <FolderOpen className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-surface-900">—</p>
              <p className="text-sm text-surface-500">Documents</p>
            </div>
          </div>
          <Link to="/patient/documents" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
            Browse <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card>
          <div className="p-6 border-b border-surface-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-surface-900">Upcoming Appointments</h2>
            <Link to="/patient/appointments" className="text-sm font-medium text-primary-600 hover:text-primary-700">
              View all <ArrowRight className="w-4 h-4 ml-1 inline" />
            </Link>
          </div>
          <div className="p-6">
            {appointmentsLoading ? (
              <CardSkeleton />
            ) : upcomingAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                <p className="text-surface-600">No upcoming appointments</p>
                <Link to="/patient/appointments/book" className="mt-3 inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-700">
                  Book an appointment <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((apt) => (
                  <Link
                    key={apt.appointmentID}
                    to={`/patient/appointments`}
                    className="flex items-center justify-between p-4 rounded-xl border border-surface-200 hover:bg-surface-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                        <Calendar className="w-5 h-5 text-primary-600" />
                      </div>
                      <div>
                        <p className="font-medium text-surface-900">Neurology Follow-up</p>
                        <p className="text-sm text-surface-500">
                          {format(new Date(apt.appointmentDate), 'EEEE, MMMM d, yyyy')}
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
            <h2 className="text-lg font-semibold text-surface-900">Latest Prediction</h2>
            {latestPrediction && (
              <Link to="/patient/results" className="text-sm font-medium text-primary-600 hover:text-primary-700">
                View details <ArrowRight className="w-4 h-4 ml-1 inline" />
              </Link>
            )}
          </div>
          <div className="p-6">
            {predictionsLoading ? (
              <CardSkeleton />
            ) : !latestPrediction ? (
              <div className="text-center py-8">
                <AlertTriangle className="w-12 h-12 text-surface-300 mx-auto mb-3" />
                <p className="text-surface-600 mb-2">No approved results yet</p>
                <p className="text-sm text-surface-500">
                  Predictions become available after your doctor reviews and approves them.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-surface-50">
                    <p className="text-sm text-surface-500 mb-1">12-Month Risk</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-surface-900">{latestPrediction.probability12Months}%</span>
                      <Badge variant={latestPrediction.riskLevel12Months.toLowerCase() as any} dot>
                        {latestPrediction.riskLevel12Months}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-surface-50">
                    <p className="text-sm text-surface-500 mb-1">24-Month Risk</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold text-surface-900">{latestPrediction.probability24Months}%</span>
                      <Badge variant={latestPrediction.riskLevel24Months.toLowerCase() as any} dot>
                        {latestPrediction.riskLevel24Months}
                      </Badge>
                    </div>
                  </div>
                </div>
                <Alert variant="info" className="text-sm">
                  <strong>Important:</strong> This is a decision-support estimate, not a diagnosis. 
                  Low risk does not guarantee relapse-free; high risk does not confirm relapse will occur. 
                  Discuss with your doctor.
                </Alert>
                <div className="flex items-center gap-2 text-sm text-surface-500">
                  <Clock className="w-4 h-4" />
                  <span>Predicted on {format(new Date(latestPrediction.predictionDate), 'MMMM d, yyyy')}</span>
                  <span>•</span>
                  <span>By {latestPrediction.responsibleDoctor}</span>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="p-6 border-b border-surface-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-surface-900">Recent Notifications</h2>
          <Link to="/patient/notifications" className="text-sm font-medium text-primary-600 hover:text-primary-700">
            View all <ArrowRight className="w-4 h-4 ml-1 inline" />
          </Link>
        </div>
        <div className="p-6">
          {notificationsLoading ? (
            <CardSkeleton />
          ) : notifications?.data?.length === 0 ? (
            <div className="text-center py-8">
              <Bell className="w-12 h-12 text-surface-300 mx-auto mb-3" />
              <p className="text-surface-600">No notifications</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications?.data?.slice(0, 5).map((notification) => (
                <Link
                  key={notification.notificationID}
                  to="/patient/notifications"
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-xl border transition-colors',
                    notification.status === 'unread' 
                      ? 'bg-primary-50 border-primary-100' 
                      : 'border-surface-200 hover:bg-surface-50'
                  )}
                >
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                    notification.status === 'unread' ? 'bg-primary-100 text-primary-600' : 'bg-surface-100 text-surface-400'
                  )}>
                    <Bell className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-sm', notification.status === 'unread' ? 'font-medium text-surface-900' : 'text-surface-700')}>
                      {notification.message}
                    </p>
                    <p className="text-xs text-surface-500 mt-1">
                      {format(new Date(notification.date), 'MMM d, yyyy h:mm a')}
                    </p>
                  </div>
                  {notification.status === 'unread' && (
                    <span className="w-2 h-2 rounded-full bg-primary-500 flex-shrink-0 mt-1.5" />
                  )}
                </Link>
              ))}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}