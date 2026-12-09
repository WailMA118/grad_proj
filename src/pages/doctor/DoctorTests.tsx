import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Dropdown';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { Modal } from '../../components/ui/Modal';
import { Alert } from '../../components/ui/Alert';
import { format } from 'date-fns';
import { FlaskConical, Plus, Search, Eye, FileText, Upload, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';

export function DoctorTests() {
  const { user } = useAuth();
  const doctorId = user?.userID;
  const queryClient = useQueryClient();

  const { data: tests, isLoading: testsLoading } = useQuery({
    queryKey: ['doctor-tests', doctorId],
    queryFn: () => api.tests.listByPatient(1), // This would need a proper endpoint for doctor's tests
    enabled: !!doctorId,
  });

  const { data: testResults, isLoading: resultsLoading } = useQuery({
    queryKey: ['doctor-test-results'],
    queryFn: () => Promise.resolve({ data: [], error: null, success: true } as any),
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [selectedTest, setSelectedTest] = useState<typeof tests?.data?.[0] | null>(null);

  const allTests = tests?.data || [];
  const filteredTests = allTests.filter(test => {
    const matchesSearch = !search || 
      test.testName.toLowerCase().includes(search.toLowerCase()) ||
      `Patient #${test.testID}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || test.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const requestMutation = useMutation({
    mutationFn: (data: { visitID: number; testName: string; testType: string; notes?: string }) => 
      api.tests.request({ ...data, doctorID: doctorId! }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctor-tests', doctorId] });
      setIsRequestOpen(false);
    },
  });

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'requested': return 'pending';
      case 'result_available': return 'low';
      case 'completed': return 'default';
      default: return 'default';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Medical Tests</h1>
          <p className="text-surface-600 mt-1">Request and track medical tests for your patients.</p>
        </div>
        <Button onClick={() => setIsRequestOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Request Test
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
              placeholder="Search tests..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus-visible:outline-none"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'All Statuses', value: 'all' },
              { label: 'Requested', value: 'requested' },
              { label: 'Result Available', value: 'result_available' },
              { label: 'Completed', value: 'completed' },
            ]}
            placeholder="Filter by status"
            className="w-full sm:w-56"
          />
        </div>
      </Card>

      <Card>
        {testsLoading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : filteredTests.length === 0 ? (
          <div className="p-12 text-center">
            <FlaskConical className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No tests found</h3>
            <p className="text-surface-500 mb-4">Try adjusting your search or request a new test.</p>
            <Button onClick={() => setIsRequestOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Request Test
            </Button>
          </div>
        ) : (
          <Table
            data={filteredTests}
            keyExtractor={(test) => test.testID}
            columns={[
              {
                key: 'name',
                header: 'Test',
                render: (test) => (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                      <FlaskConical className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">{test.testName}</p>
                      <p className="text-sm text-surface-500">Patient #{test.testID}</p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'date',
                header: 'Requested',
                render: (test) => <p className="text-surface-700">{format(new Date(test.requestDate), 'MMM d, yyyy')}</p>,
              },
              {
                key: 'status',
                header: 'Status',
                render: (test) => (
                  <Badge variant={getStatusVariant(test.status) as any} dot>
                    {test.status.replace('_', ' ')}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (test) => (
                  <div className="flex items-center gap-1">
                    {test.status === 'result_available' && (
                      <Button variant="outline" size="sm">
                        <Eye className="w-4 h-4 mr-1" />
                        View Result
                      </Button>
                    )}
                    <Button variant="ghost" size="sm">
                      <FileText className="w-4 h-4" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        isOpen={isRequestOpen}
        onClose={() => setIsRequestOpen(false)}
        title="Request Medical Test"
        size="md"
      >
        <form onSubmit={(e) => { e.preventDefault(); requestMutation.mutate({ visitID: 1, testName: '', testType: '' }); }} className="space-y-4">
          <Alert variant="info" className="text-sm">
            <AlertTriangle className="w-4 h-4 mr-2" />
            Select a patient visit and specify the test to request. The patient will be notified.
          </Alert>

          <Input label="Patient Visit" value="Latest visit" disabled />
          
          <Input
            label="Test Name"
            placeholder="e.g., MRI Brain with contrast, MOG-IgG titer"
            required
          />

          <Select
            label="Test Type"
            value=""
            onChange={() => {}}
            options={[
              { label: 'MRI', value: 'mri' },
              { label: 'Blood Work', value: 'blood' },
              { label: 'CSF Analysis', value: 'csf' },
              { label: 'Other', value: 'other' },
            ]}
            placeholder="Select test type"
            required
          />

          <Input label="Notes" type="textarea" placeholder="Clinical indication, urgency, special instructions..." rows={3} />

          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
            <Button type="button" variant="outline" onClick={() => setIsRequestOpen(false)} disabled={requesting}>
              Cancel
            </Button>
            <Button type="submit" loading={requesting || requestMutation.isPending}>
              <Plus className="w-4 h-4 mr-2" />
              Request Test
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}