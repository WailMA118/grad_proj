import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Dropdown';
import { Card } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { ArrowLeft, UserPlus, CheckCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

const newPatientSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Please enter a valid email address'),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  address: z.string().min(1, 'Address is required'),
  ethnicity: z.string().min(1, 'Ethnicity is required'),
  maritalStatus: z.string().optional(),
  onsetDate: z.string().min(1, 'Disease onset date is required'),
});

type NewPatientForm = z.infer<typeof newPatientSchema>;

export function SecretaryNewPatient() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [createdPatientId, setCreatedPatientId] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<NewPatientForm>({
    resolver: zodResolver(newPatientSchema),
  });

  const onSubmit = async (data: NewPatientForm) => {
    setError('');
    setIsSubmitting(true);
    
    try {
      const response = await api.patients.create({
        fullName: `${data.firstName} ${data.lastName}`,
        email: data.email,
        role: 'patient',
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber ? [data.phoneNumber] : undefined,
        dateOfBirth: data.dateOfBirth,
        gender: data.gender,
        address: data.address,
        ethnicity: data.ethnicity,
        maritalStatus: data.maritalStatus,
        onsetDate: data.onsetDate,
      });
      
      if (response.success && response.data) {
        setSuccess(true);
        setCreatedPatientId(response.data.userID);
      } else {
        setError(response.error || 'Failed to create patient');
      }
    } catch {
      setError('Failed to create patient. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card className="p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-surface-900 mb-2">Patient Created Successfully!</h2>
          <p className="text-surface-600 mb-6">
            The patient account and medical record have been created. 
            The patient can now log in with their email.
          </p>
          <div className="space-y-3">
            <Link to="/secretary/patients">
              <Button variant="outline" className="w-full">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Patients
              </Button>
            </Link>
            {createdPatientId && (
              <Link to={`/secretary/patients/${createdPatientId}`}>
                <Button className="w-full">
                  View Patient Record
                </Button>
              </Link>
            )}
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-4 mb-4">
        <Link to="/secretary/patients" className="p-2 rounded-lg text-surface-500 hover:bg-surface-100 hover:text-surface-700">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Add New Patient</h1>
          <p className="text-surface-600">Create a new patient account and medical record.</p>
        </div>
      </div>

      {error && <Alert variant="danger" dismissible onDismiss={() => setError('')}>{error}</Alert>}

      <Card className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Alert variant="info" className="text-sm">
            <UserPlus className="w-4 h-4 mr-2" />
            This will create both a patient account and an associated medical record.
          </Alert>

          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              label="First Name"
              error={errors.firstName?.message}
              {...register('firstName')}
              disabled={isSubmitting}
            />
            <Input
              label="Last Name"
              error={errors.lastName?.message}
              {...register('lastName')}
              disabled={isSubmitting}
            />
          </div>

          <Input
            label="Email"
            type="email"
            placeholder="patient@email.com"
            error={errors.email?.message}
            {...register('email')}
            disabled={isSubmitting}
          />

          <Input
            label="Phone Number"
            type="tel"
            placeholder="+1 (555) 000-0000"
            {...register('phoneNumber')}
            disabled={isSubmitting}
          />

          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              label="Date of Birth"
              type="date"
              max={new Date().toISOString().split('T')[0]}
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
              disabled={isSubmitting}
            />
            <Select
              label="Gender"
              value={watch('gender') || ''}
              onChange={(value) => setValue('gender', value)}
              options={[
                { label: 'Female', value: 'Female' },
                { label: 'Male', value: 'Male' },
                { label: 'Other', value: 'Other' },
                { label: 'Prefer not to say', value: 'prefer_not_to_say' },
              ]}
              placeholder="Select gender"
              error={errors.gender?.message}
              disabled={isSubmitting}
            />
          </div>

          <Input
            label="Address"
            placeholder="123 Main St, City, State ZIP"
            error={errors.address?.message}
            {...register('address')}
            disabled={isSubmitting}
          />

          <div className="grid sm:grid-cols-2 gap-5">
            <Input
              label="Ethnicity"
              placeholder="e.g., Caucasian, African American, Hispanic, Asian"
              error={errors.ethnicity?.message}
              {...register('ethnicity')}
              disabled={isSubmitting}
            />
            <Select
              label="Marital Status"
              value={watch('maritalStatus') || ''}
              onChange={(value) => setValue('maritalStatus', value)}
              options={[
                { label: 'Single', value: 'Single' },
                { label: 'Married', value: 'Married' },
                { label: 'Divorced', value: 'Divorced' },
                { label: 'Widowed', value: 'Widowed' },
                { label: 'Prefer not to say', value: 'prefer_not_to_say' },
              ]}
              placeholder="Select status"
              disabled={isSubmitting}
            />
          </div>

          <Input
            label="Disease Onset Date"
            type="date"
            max={new Date().toISOString().split('T')[0]}
            error={errors.onsetDate?.message}
            {...register('onsetDate')}
            disabled={isSubmitting}
          />

          <Alert variant="info" className="text-sm">
            <strong>Note:</strong> A medical record will be automatically created and linked to this patient account.
          </Alert>

          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
            <Link to="/secretary/patients">
              <Button type="button" variant="outline" disabled={isSubmitting}>
                Cancel
              </Button>
            </Link>
            <Button type="submit" loading={isSubmitting}>
              <UserPlus className="w-4 h-4 mr-2" />
              Create Patient
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}