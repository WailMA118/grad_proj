import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Dropdown';
import { Card } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { Calendar, ArrowLeft, Clock } from 'lucide-react';
import { cn } from '../../utils/cn';

const bookingSchema = z.object({
  preferredDate: z.string().min(1, 'Please select a preferred date'),
  preferredTime: z.string().min(1, 'Please select a preferred time'),
  reason: z.string().min(10, 'Please provide a reason (at least 10 characters)'),
  notes: z.string().optional(),
});

type BookingForm = z.infer<typeof bookingSchema>;

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

const minDate = new Date();
minDate.setDate(minDate.getDate() + 1);
const maxDate = new Date();
maxDate.setMonth(maxDate.getMonth() + 3);

export function PatientBookAppointment() {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
  });

  const onSubmit = async (data: BookingForm) => {
    setError('');
    setIsSubmitting(true);
    
    try {
      await api.appointments.create({
        patientID: user!.userID,
        doctorID: 1,
        appointmentDate: `${data.preferredDate}T${data.preferredTime}:00`,
        status: 'booked',
        notes: data.reason + (data.notes ? `\n\n${data.notes}` : ''),
        secretaryID: 3,
      });
      setSuccess(true);
    } catch {
      setError('Failed to book appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900 mb-2">Appointment Booked!</h2>
          <p className="text-surface-600 mb-6">
            Your appointment request has been submitted. You'll receive a confirmation notification once it's approved.
          </p>
          <Link to="/patient/appointments">
            <Button>View My Appointments</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-4">
        <Link to="/patient/appointments" className="p-2 rounded-lg text-surface-500 hover:bg-surface-100 hover:text-surface-700">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Book Appointment</h1>
          <p className="text-surface-600">Schedule your next neurology follow-up visit.</p>
        </div>
      </div>

      {error && <Alert variant="danger" dismissible onDismiss={() => setError('')}>{error}</Alert>}

      <Card className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Preferred Date</label>
            <Input
              type="date"
              min={minDate.toISOString().split('T')[0]}
              max={maxDate.toISOString().split('T')[0]}
              error={errors.preferredDate?.message}
              {...register('preferredDate')}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Preferred Time</label>
            <Select
              value={watch('preferredTime') || ''}
              onChange={(value) => setValue('preferredTime', value)}
              options={timeSlots.map(slot => ({ label: slot, value: slot }))}
              placeholder="Select a time"
              error={errors.preferredTime?.message}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Reason for Visit <span className="text-red-500">*</span></label>
            <Input
              type="text"
              placeholder="e.g., Routine follow-up, new symptoms, medication review"
              error={errors.reason?.message}
              {...register('reason')}
              disabled={isSubmitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Additional Notes</label>
            <Input
              type="textarea"
              placeholder="Any specific concerns or questions for your doctor"
              {...register('notes')}
              disabled={isSubmitting}
            />
          </div>

          <Alert variant="info" className="text-sm">
            <strong>Note:</strong> This is a booking request. Your appointment will be confirmed by the clinic secretary. 
            You'll receive a notification once it's approved.
          </Alert>

          <div className="flex gap-3 pt-4">
            <Link to="/patient/appointments">
              <Button type="button" variant="outline" className="flex-1">Cancel</Button>
            </Link>
            <Button type="submit" className="flex-1" loading={isSubmitting}>
              <Clock className="w-4 h-4 mr-2" />
              Request Appointment
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}