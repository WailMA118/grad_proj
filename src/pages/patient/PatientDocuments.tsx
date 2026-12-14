import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import type { Patient } from '../../types';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { format } from 'date-fns';
import { FileText, Upload, Eye, Download, Trash2, AlertTriangle } from 'lucide-react';
import { cn } from '../../utils/cn';

export function PatientDocuments() {
  const { user } = useAuth();
  const recordId = (user as Patient | null)?.recordID;
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<'MRI' | 'Report'>('Report');

  const { data: documents, isLoading, refetch } = useQuery({
    queryKey: ['patient-documents', recordId],
    queryFn: () => api.documents.listByRecord(recordId!),
    enabled: !!recordId,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const maxSize = 50 * 1024 * 1024; // 50MB
      if (file.size > maxSize) {
        setUploadError('File size must be less than 50MB');
        return;
      }
      const allowedTypes = ['application/pdf', 'application/dicom', 'image/jpeg', 'image/png', 'application/zip'];
      if (!allowedTypes.some(type => file.type === type || file.name.endsWith('.dcm') || file.name.endsWith('.zip'))) {
        setUploadError('Invalid file type. Allowed: PDF, DICOM (.dcm), ZIP, JPEG, PNG');
        return;
      }
      setSelectedFile(file);
      setUploadError('');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !recordId) return;
    setUploading(true);
    setUploadError('');
    
    try {
      await api.documents.upload(recordId, selectedFile, 'Patient Upload', fileType);
      setIsUploadOpen(false);
      setSelectedFile(null);
      setFileType('Report');
      refetch();
    } catch {
      setUploadError('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId: number) => {
    if (!confirm('Are you sure you want to delete this document?')) return;
    
    try {
      await api.documents.delete(documentId);
      refetch();
    } catch {
      alert('Failed to delete document');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">My Documents</h1>
          <p className="text-surface-600 mt-1">Manage your medical documents and MRI scans.</p>
        </div>
        <Button onClick={() => setIsUploadOpen(true)}>
          <Upload className="w-4 h-4 mr-2" />
          Upload Document
        </Button>
      </div>

      <Alert variant="info" className="text-sm">
        <strong>Supported formats:</strong> PDF reports, DICOM (.dcm), ZIP archives, JPEG/PNG images. 
        Maximum file size: 50MB. MRI uploads will be processed for AI analysis.
      </Alert>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : documents?.data?.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-16 h-16 text-surface-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-surface-900 mb-2">No documents yet</h3>
            <p className="text-surface-500 mb-6">You haven't uploaded any documents yet.</p>
            <Button onClick={() => setIsUploadOpen(true)}>
              <Upload className="w-4 h-4 mr-2" />
              Upload Your First Document
            </Button>
          </div>
        ) : (
          <Table
            data={documents?.data ?? []}
            keyExtractor={(doc) => doc.documentID}
            columns={[
              {
                key: 'name',
                header: 'Document',
                render: (doc) => (
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      'w-10 h-10 rounded-xl flex items-center justify-center',
                      doc.type === 'MRI' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'
                    )}>
                      {doc.type === 'MRI' ? <FileText className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                    </div>
                    <div>
                      <p className="font-medium text-surface-900 truncate max-w-xs">{doc.fileName}</p>
                      <p className="text-sm text-surface-500">
                        {doc.type} • {format(new Date(doc.uploadDate), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                ),
              },
              {
                key: 'source',
                header: 'Source',
                render: (doc) => (
                  <span className="text-surface-700">{doc.source}</span>
                ),
              },
              {
                key: 'type',
                header: 'Type',
                render: (doc) => (
                  <Badge variant={doc.type === 'MRI' ? 'info' : 'default'}>
                    {doc.type}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (doc) => (
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" aria-label="View document">
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" aria-label="Download document">
                      <Download className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(doc.documentID)} aria-label="Delete document">
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                ),
              },
            ]}
          />
        )}
      </Card>

      <Modal
        isOpen={isUploadOpen}
        onClose={() => {
          setIsUploadOpen(false);
          setSelectedFile(null);
          setUploadError('');
        }}
        title="Upload Document"
        description="Select a file to upload to your medical record"
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Document Type</label>
            <div className="grid grid-cols-2 gap-3">
              {(['Report', 'MRI'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFileType(type)}
                  className={cn(
                    'p-4 rounded-xl border-2 transition-all',
                    fileType === type
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-surface-200 hover:border-primary-300'
                  )}
                >
                  <div className="flex items-center justify-center gap-2">
                    {type === 'MRI' ? <FileText className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                    <span className="font-medium capitalize">{type.toLowerCase()}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-700 mb-1.5">Select File</label>
            <div className={cn(
              'border-2 border-dashed rounded-xl p-6 text-center transition-colors',
              selectedFile ? 'border-primary-300 bg-primary-50' : 'border-surface-200 hover:border-primary-300'
            )}>
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
                accept=".pdf,.dcm,.zip,.jpg,.jpeg,.png"
              />
              {selectedFile ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-10 h-10 text-primary-500" />
                  <div className="text-left">
                    <p className="font-medium text-surface-900">{selectedFile.name}</p>
                    <p className="text-sm text-surface-500">{(selectedFile.size / 1024 / 1024).toFixed(1)} MB</p>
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
                  <p className="text-sm text-surface-400">PDF, DICOM, ZIP, JPG, PNG (max 50MB)</p>
                  <Button variant="outline" className="mt-4" onClick={() => document.getElementById('file-upload')?.click()}>
                    Choose File
                  </Button>
                </>
              )}
            </div>
            {uploadError && <p className="mt-2 text-sm text-red-600" role="alert">{uploadError}</p>}
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-surface-200">
            <Button variant="outline" onClick={() => setIsUploadOpen(false)} disabled={uploading}>
              Cancel
            </Button>
            <Button onClick={handleUpload} loading={uploading} disabled={!selectedFile || uploading}>
              <Upload className="w-4 h-4 mr-2" />
              Upload
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}