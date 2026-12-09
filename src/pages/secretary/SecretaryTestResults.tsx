import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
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
import { FileText, Upload, Search, Eye, Download, Plus, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';

export function SecretaryTestResults() {
  const { data: tests, isLoading: testsLoading } = useQuery({
    queryKey: ['secretary-tests'],
    queryFn: () => api.tests.listByPatient(1), // This would need a proper endpoint
  });
  const { data: results, isLoading: resultsLoading } = useQuery({
    queryKey: ['secretary-test-results'],
    queryFn: () => Promise.resolve({ data: [], error: null, success: true } as any),
  });

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [selectedTest, setSelectedTest] = useState<typeof tests?.data?.[0] | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const allTests = tests?.data || [];
  const filteredTests = allTests.filter(test => {
    const matchesSearch = !search || 
      test.testName.toLowerCase().includes(search.toLowerCase()) ||
      `Patient #${test.testID}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || test.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSize = 50 * 1024 * 1024;
      if (file.size > maxSize) {
        setUploadError('File size must be less than 50MB');
        return;
      }
      setSelectedFile(file);
      setUploadError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !selectedTest) return;
    setUploading(true);
    setUploadError('');
    
    try {
      await api.tests.addResult(selectedTest.testID, {
        resultDate: new Date().toISOString().split('T')[0],
        resultValue: selectedFile.name,
        uploadedBy: 1,
        filePath: `/results/${selectedFile.name}`,
        uploadedAt: new Date().toISOString(),
        testID: selectedTest.testID,
      });
      setIsUploadOpen(false);
      setSelectedFile(null);
      setSelectedTest(null);
    } catch {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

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
          <h1 className="font-display text-2xl font-bold text-surface-900">Test Results Management</h1>
          <p className="text-surface-600 mt-1">Upload and manage patient test results.</p>
        </div>
        <Button onClick={() => {}} disabled>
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
            <FileText className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No tests found</h3>
            <p className="text-surface-500">Try adjusting your search or filters.</p>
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
                      <FileText className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-medium text-surface-900">{test.testName}</p>
                      <p className="text-sm text-surface-500">Patient #{test.testID}</p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'requested',
                header: 'Requested',
                render: (test) => (
                  <p className="text-surface-700">{format(new Date(test.requestDate), 'MMM d, yyyy')}</p>
                ),
              },
              {
                key: 'doctor',
                header: 'Requested By',
                render: () => <p className="text-surface-700">Dr. Sarah Mitchell</p>,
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
                    {test.status === 'requested' && (
                      <Button variant="outline" size="sm" onClick={() => { setSelectedTest(test); setIsUploadOpen(true); }}>
                        <Upload className="w-4 h-4 mr-1" />
                        Upload
                      </Button>
                    )}
                    {test.status === 'result_available' && (
                      <Button variant="ghost" size="sm">
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        isOpen={isUploadOpen}
        onClose={() => { setIsUploadOpen(false); setSelectedTest(null); setSelectedFile(null); setUploadError(''); }}
        title="Upload Test Result"
        size="md"
      >
        <div className="space-y-4">
          {selectedTest && (
            <Alert variant="info" className="text-sm">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Uploading result for <strong>{selectedTest.testName}</strong> (Patient #{selectedTest.testID})
            </Alert>
          )}

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Result File</label>
            <div className={cn(
              'border-2 border-dashed rounded-xl p-6 text-center transition-colors',
              selectedFile ? 'border-primary-300 bg-primary-50' : 'border-surface-200 hover:border-primary-300'
            )}>
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                id="result-file-upload"
                accept=".pdf,.txt,.jpg,.jpeg,.png"
              />
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-10 h-10 text-primary-500" />
                  <div className="text-left">
                    <p className="font-medium text-surface-900">{selectedFile.name}</p>
                    <p className="text-sm text-surface-500">{(selectedFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="text-surface-400 hover:text-surface-600"
                    aria-label="Remove file"
                  >
                    <AlertTriangle className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <>
                  <Upload className="w-10 h-10 text-surface-300 mx-auto mb-3" />
                  <p className="text-surface-600 mb-1">Click to select or drag and drop</p>
                  <p className="text-sm text-surface-400">PDF, TXT, JPG, PNG (max 50MB)</p>
                  <Button variant="outline" className="mt-4" onClick={() => document.getElementById('result-file-upload')?.click()}>
                    Choose File
                  </Button>
                </>
              )}
            </div>
            {uploadError && <p className="mt-2 text-sm text-red-600" role="alert">{uploadError}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
            <Button variant="outline" onClick={() => { setIsUploadOpen(false); setSelectedTest(null); setSelectedFile(null); setUploadError(''); }} disabled={uploading}>
              Cancel
            </Button>
            <Button onClick={handleUpload} loading={uploading} disabled={!selectedFile || uploading}>
              <Upload className="w-4 h-4 mr-2" />
              Upload Result
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}