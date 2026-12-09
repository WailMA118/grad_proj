import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { format } from 'date-fns';
import { Bell, Check, Mail, Calendar, FlaskConical, Brain, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';

const notificationIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  appointment: Calendar,
  test_request: FlaskConical,
  result_available: Check,
  prediction_approved: Brain,
  general: Bell,
};

export function PatientNotifications() {
  const { user } = useAuth();
  const patientId = user?.userID;
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ['patient-notifications', patientId],
    queryFn: () => api.notifications.listByUser(patientId!),
    enabled: !!patientId,
  });

  const markReadMutation = useMutation({
    mutationFn: (id: number) => api.notifications.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patient-notifications', patientId] });
    },
  });

  const allNotifications = notifications?.data || [];
  const unreadCount = allNotifications.filter(n => n.status === 'unread').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Notifications</h1>
          <p className="text-surface-600 mt-1">
            {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="outline"
            onClick={() => {
              allNotifications.filter(n => n.status === 'unread').forEach(n => markReadMutation.mutate(n.notificationID));
            }}
            disabled={markReadMutation.isPending}
          >
            Mark all as read
          </Button>
        )}
      </div>

      <Card>
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="animate-pulse flex items-start gap-3 p-4">
                <div className="w-10 h-10 rounded-xl bg-surface-200 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-surface-200 rounded" />
                  <div className="h-3 w-1/2 bg-surface-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : allNotifications.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No notifications</h3>
            <p className="text-surface-500">You're all caught up!</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-200">
            {allNotifications.map((notification) => {
              const Icon = notificationIcons[notification.type] || Bell;
              return (
                <div
                  key={notification.notificationID}
                  className={cn(
                    'p-4 flex items-start gap-3 transition-colors',
                    notification.status === 'unread' ? 'bg-primary-50' : 'hover:bg-surface-50'
                  )}
                >
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
                    notification.status === 'unread' ? 'bg-primary-100 text-primary-600' : 'bg-surface-100 text-surface-400'
                  )}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <p className={cn(
                        notification.status === 'unread' ? 'font-medium text-surface-900' : 'text-surface-700'
                      )}>
                        {notification.message}
                      </p>
                      <span className="text-xs text-surface-500 whitespace-nowrap">
                        {format(new Date(notification.date), 'MMM d, yyyy h:mm a')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="default" size="sm">
                        {notification.type.replace('_', ' ')}
                      </Badge>
                      {notification.status === 'unread' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => markReadMutation.mutate(notification.notificationID)}
                          disabled={markReadMutation.isPending}
                          className="h-7 px-2"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}