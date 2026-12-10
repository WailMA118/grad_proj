import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { format } from 'date-fns';
import { Calendar, Search, Stethoscope } from 'lucide-react';

export function DoctorAppointments() {
  const { user } = useAuth();
  const doctorId = user?.userID;

  const { data: appointments, isLoading } = useQuery({
    queryKey: ['doctor-appointments', doctorId],
    queryFn: () => api.appointments.list(undefined, doctorId),
    enabled: !!doctorId,
  });

  const { data: patientsRes } = useQuery({
    queryKey: ['patients', 'all'],
    queryFn: () => api.patients.list(1, 200),
  });
  const patientName = (id: number) => patientsRes?.data?.data.find(p => p.userID === id)?.fullName ?? `Patient #${id}`;

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'upcoming' | 'past'>('upcoming');

  const now = new Date();
  const todayStr = format(now, 'yyyy-MM-dd');

  const allAppointments = appointments?.data || [];
  const filteredAppointments = allAppointments.filter(apt => {
    const aptDate = format(new Date(apt.appointmentDate), 'yyyy-MM-dd');
    const matchesSearch = !search || `${patientName(apt.patientID)} #${apt.patientID}`.toLowerCase().includes(search.toLowerCase());
    
    let matchesDate = true;
    if (dateFilter === 'today') matchesDate = aptDate === todayStr;
    else if (dateFilter === 'upcoming') matchesDate = aptDate >= todayStr;
    else if (dateFilter === 'past') matchesDate = aptDate < todayStr;
    
    return matchesSearch && matchesDate;
  });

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
          <h1 className="font-display text-2xl font-bold text-surface-900">My Appointments</h1>
          <p className="text-surface-600 mt-1">View and manage your clinical schedule.</p>
        </div>
      </div>

      <Card className="p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search appointments..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus-visible:outline-none"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="w-full sm:w-48 px-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus-visible:outline-none bg-white"
          >
            <option value="upcoming">Upcoming</option>
            <option value="today">Today</option>
            <option value="past">Past</option>
            <option value="all">All</option>
          </select>
        </div>
      </Card>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : filteredAppointments.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No appointments found</h3>
            <p className="text-surface-500">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <Table
            data={filteredAppointments}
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
                key: 'patient',
                header: 'Patient',
                render: (apt) => (
                  <div>
                    <p className="font-medium text-surface-900">{patientName(apt.patientID)}</p>
                    <p className="text-sm text-surface-500">ID #{apt.patientID}</p>
                  </div>
                ),
              },
              {
                key: 'type',
                header: 'Type',
                render: () => 'Neurology Follow-up',
              },
              {
                key: 'status',
                header: 'Status',
                render: (apt) => (
                  <Badge variant={getStatusColor(apt.status) as any} dot>
                    {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (apt) => (
                  <div className="flex flex-wrap gap-2">
                    {apt.status !== 'cancelled' && (
                      <Link to={`/doctor/visits/new?appointment=${apt.appointmentID}`}>
                        <Button size="sm">
                          <Stethoscope className="w-4 h-4" />
                          {apt.status === 'completed' ? 'Add visit' : 'Record visit'}
                        </Button>
                      </Link>
                    )}
                    <Link to={`/doctor/patients/${apt.patientID}`}>
                      <Button variant="ghost" size="sm">View Record</Button>
                    </Link>
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>
    </div>
  );
}