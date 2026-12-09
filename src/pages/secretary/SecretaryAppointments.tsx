import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../../services/api/client';
import type { Appointment, AppointmentStatus } from '../../types';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input, Textarea } from '../../components/ui/Input';
import { Select } from '../../components/ui/Dropdown';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { format } from 'date-fns';
import { Calendar, Plus, Search, Edit, Trash2 } from 'lucide-react';

const appointmentStatuses = ['booked', 'completed', 'cancelled', 'modified'] as const;

export function SecretaryAppointments() {
  const { data: appointments, isLoading } = useQuery({
    queryKey: ['secretary-appointments'],
    queryFn: () => api.appointments.list(),
  });
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [isSubmitting] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.appointments.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['secretary-appointments'] }),
  });

  const updateMutation = useMutation({
    mutationFn: (data: { id: number; status: string; notes?: string }) => 
      api.appointments.update(data.id, { status: data.status as any, notes: data.notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['secretary-appointments'] });
      setIsModalOpen(false);
      setEditingAppointment(null);
    },
  });

  const allAppointments = appointments?.data || [];
  const filteredAppointments = allAppointments.filter(apt => {
    const matchesSearch = !search || 
      `Patient #${apt.patientID}`.toLowerCase().includes(search.toLowerCase()) ||
      apt.notes?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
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

  const handleEdit = (apt: typeof allAppointments[0]) => {
    setEditingAppointment(apt);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this appointment?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleStatusChange = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingAppointment) return;
    
    const formData = new FormData(e.currentTarget);
    const status = formData.get('status') as string;
    const notes = formData.get('notes') as string;
    
    updateMutation.mutate({ id: editingAppointment.appointmentID, status, notes });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Appointments Management</h1>
          <p className="text-surface-600 mt-1">View, modify, and manage all clinic appointments.</p>
        </div>
        <Button onClick={() => navigate('/secretary/patients/new') as any}>
          <Plus className="w-4 h-4 mr-2" />
          Book Appointment
        </Button>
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
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Booked', value: 'booked' },
              { label: 'Completed', value: 'completed' },
              { label: 'Cancelled', value: 'cancelled' },
              { label: 'Modified', value: 'modified' },
            ]}
            placeholder="Filter by status"
            className="w-full sm:w-48"
          />
        </div>
      </Card>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : filteredAppointments.length === 0 ? (
          <div className="p-12 text-center">
            <Calendar className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No appointments found</h3>
            <p className="text-surface-500 mb-6">Try adjusting your search or filters.</p>
          </div>
        ) : (
          <>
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
                    <p className="text-surface-900">Patient #{apt.patientID}</p>
                  ),
                },
                {
                  key: 'doctor',
                  header: 'Doctor',
                  render: (_apt) => (
                    <p className="text-surface-700">Dr. Sarah Mitchell</p>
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
                  key: 'notes',
                  header: 'Notes',
                  render: (apt) => (
                    <p className="text-sm text-surface-500 truncate max-w-xs">{apt.notes || '—'}</p>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (apt) => (
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(apt)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(apt.appointmentID)}>
                        <Trash2 className="w-4 h-4 text-red-500" />
                      </Button>
                    </div>
                  ),
                },
              ]}
            />
          </>
        )}
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => { setIsModalOpen(false); setEditingAppointment(null); }}
        title="Modify Appointment"
        size="md"
      >
        <form onSubmit={handleStatusChange} className="space-y-4">
          <Input
            label="Patient"
            value={`Patient #${editingAppointment?.patientID}`}
            disabled
          />
          <Input
            label="Date & Time"
            value={editingAppointment ? format(new Date(editingAppointment.appointmentDate), 'MMM d, yyyy h:mm a') : ''}
            disabled
          />
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Status</label>
            <Select
              name="status"
              value={editingAppointment?.status || ''}
              onChange={(value) => setEditingAppointment(prev => prev ? { ...prev, status: value as AppointmentStatus } : prev)}
              options={appointmentStatuses.map(s => ({ label: s.charAt(0).toUpperCase() + s.slice(1), value: s }))}
              required
            />
          </div>
          <Textarea
            name="notes"
            label="Notes"
            defaultValue={editingAppointment?.notes || ''}
            placeholder="Add notes..."
            rows={3}
          />
          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
            <Button type="button" variant="outline" onClick={() => { setIsModalOpen(false); setEditingAppointment(null); }}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting || updateMutation.isPending}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}