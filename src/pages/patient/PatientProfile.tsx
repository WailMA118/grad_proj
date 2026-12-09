import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Dropdown';
import { Card } from '../../components/ui/Card';
import { Alert } from '../../components/ui/Alert';
import { Avatar } from '../../components/ui/Avatar';
import { AlertTriangle, CheckCircle, User, Save } from 'lucide-react';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Please enter a valid email address'),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.string().min(1, 'Gender is required'),
  address: z.string().min(1, 'Address is required'),
  ethnicity: z.string().min(1, 'Ethnicity is required'),
  maritalStatus: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export function PatientProfile() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phoneNumber: user?.phoneNumber?.[0] || '',
      dateOfBirth: (user as any)?.dateOfBirth || '',
      gender: (user as any)?.gender || '',
      address: (user as any)?.address || '',
      ethnicity: (user as any)?.ethnicity || '',
      maritalStatus: (user as any)?.maritalStatus || '',
    },
  });

  const onSubmit = async (data: ProfileForm) => {
    setError('');
    setIsSaving(true);
    
    try {
      await api.patients.update(user!.userID, { ...data, phoneNumber: data.phoneNumber ? [data.phoneNumber] : undefined });
      setSuccess(true);
      setIsEditing(false);
      setTimeout(() => setSuccess(false), 3000);
    } catch {
      setError('Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
    setError('');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">My Profile</h1>
        <p className="text-surface-600 mt-1">Manage your personal information and account settings.</p>
      </div>

      {success && (
        <Alert variant="success" dismissible onDismiss={() => setSuccess(false)}>
          <CheckCircle className="w-4 h-4 mr-2" />
          Profile updated successfully!
        </Alert>
      )}

      {error && <Alert variant="danger" dismissible onDismiss={() => setError('')}>{error}</Alert>}

      <Card className="p-6">
        <div className="flex items-center gap-6 mb-8">
          <Avatar
            name={user?.fullName}
            size="xl"
            className="bg-primary-100 text-primary-600"
          />
          <div>
            <h2 className="text-xl font-semibold text-surface-900">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-surface-500 capitalize">{user?.role}</p>
            <p className="text-sm text-surface-400 mt-1">Patient ID: {user?.userID}</p>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Alert variant="info" className="text-sm">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Editing your profile. Some fields may require clinic verification.
            </Alert>

            <div className="grid sm:grid-cols-2 gap-5">
              <Input
                label="First Name"
                error={errors.firstName?.message}
                {...register('firstName')}
                disabled={isSaving}
              />
              <Input
                label="Last Name"
                error={errors.lastName?.message}
                {...register('lastName')}
                disabled={isSaving}
              />
            </div>

            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register('email')}
              disabled={isSaving}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="+1 (555) 000-0000"
              {...register('phoneNumber')}
              disabled={isSaving}
            />

            <div className="grid sm:grid-cols-2 gap-5">
              <Input
                label="Date of Birth"
                type="date"
                error={errors.dateOfBirth?.message}
                {...register('dateOfBirth')}
                disabled={isSaving}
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
                disabled={isSaving}
              />
            </div>

            <Input
              label="Address"
              error={errors.address?.message}
              {...register('address')}
              disabled={isSaving}
            />

            <div className="grid sm:grid-cols-2 gap-5">
              <Input
                label="Ethnicity"
                error={errors.ethnicity?.message}
                {...register('ethnicity')}
                disabled={isSaving}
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
                disabled={isSaving}
              />
            </div>

            <Alert variant="info" className="text-sm">
              <AlertTriangle className="w-4 h-4 mr-2" />
              <strong>Note:</strong> Changes to clinical information (diagnosis date, onset date, etc.) 
              must be made by your healthcare team.
            </Alert>

            <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
              <Button type="button" variant="outline" onClick={handleCancel} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" loading={isSaving}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-surface-500 mb-1">Full Name</label>
                <p className="text-surface-900">{user?.fullName}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-surface-500 mb-1">Email</label>
                <p className="text-surface-900">{user?.email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-surface-500 mb-1">Phone</label>
                <p className="text-surface-900">{user?.phoneNumber?.[0] || 'Not provided'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-surface-500 mb-1">Date of Birth</label>
                <p className="text-surface-900">{(user as any)?.dateOfBirth || 'Not provided'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-surface-500 mb-1">Gender</label>
                <p className="text-surface-900">{(user as any)?.gender || 'Not provided'}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-surface-500 mb-1">Marital Status</label>
                <p className="text-surface-900">{(user as any)?.maritalStatus || 'Not provided'}</p>
              </div>
            </div>

            <div className="pt-6 border-t border-surface-200">
              <label className="text-sm font-medium text-surface-500 mb-1">Address</label>
              <p className="text-surface-900">{(user as any)?.address || 'Not provided'}</p>
            </div>

            <div className="pt-6 border-t border-surface-200">
              <label className="text-sm font-medium text-surface-500 mb-1">Ethnicity</label>
              <p className="text-surface-900">{(user as any)?.ethnicity || 'Not provided'}</p>
            </div>

            <Alert variant="info" className="text-sm">
              <AlertTriangle className="w-4 h-4 mr-2" />
              <strong>Clinical Information:</strong> Your diagnosis date, onset date, and medical record 
              details are managed by your healthcare team and cannot be edited here.
            </Alert>

            <div className="flex justify-end pt-4">
              <Button onClick={() => setIsEditing(true)}>
                <User className="w-4 h-4 mr-2" />
                Edit Profile
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}