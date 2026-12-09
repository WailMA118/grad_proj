import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api/client';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Table, TableSkeleton } from '../../components/ui/Table';
import { Avatar } from '../../components/ui/Avatar';
import { Plus, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

interface SecretaryPatientsProps {
  patients: Array<{ userID: number; fullName: string; email: string; dateOfBirth: string; gender: string; address: string; ethnicity: string; isActive?: boolean }>;
}

export function SecretaryPatients({ patients: initialPatients }: SecretaryPatientsProps) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();
  const pageSize = 10;

  const { data: patientsData, isLoading } = useQuery({
    queryKey: ['secretary-patients', search, page],
    queryFn: () => api.patients.list(page, pageSize, search),
    initialData: { data: { data: initialPatients, total: initialPatients.length, page: 1, pageSize, totalPages: 1 } },
  });

  const allPatients = patientsData?.data?.data || [];
  const totalPages = patientsData?.data?.totalPages || 1;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const params = new URLSearchParams(searchParams);
    if (search) params.set('search', search);
    else params.delete('search');
    params.set('page', '1');
    setSearchParams(params);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-surface-900">Patient Management</h1>
          <p className="text-surface-600 mt-1">Search, view, and manage patient records.</p>
        </div>
        <Link to="/secretary/patients/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Add New Patient
          </Button>
        </Link>
      </div>

      <Card className="p-4 mb-6">
        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, or ID..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-surface-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus-visible:outline-none"
            />
          </div>
        </form>
      </Card>

      <Card>
        {isLoading ? (
          <TableSkeleton rows={5} columns={6} />
        ) : allPatients.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-surface-100 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-surface-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-surface-900 mb-2">No patients found</h3>
            <p className="text-surface-500 mb-6">Try adjusting your search or add a new patient.</p>
            <Link to="/secretary/patients/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add New Patient
              </Button>
            </Link>
          </div>
        ) : (
          <>
            <Table
              data={allPatients}
              keyExtractor={(p) => p.userID}
              columns={[
                {
                  key: 'patient',
                  header: 'Patient',
                  render: (p) => (
                    <Link to={`/secretary/patients/${p.userID}`} className="flex items-center gap-3">
                      <Avatar name={p.fullName} size="sm" />
                      <div>
                        <p className="font-medium text-surface-900">{p.fullName}</p>
                        <p className="text-sm text-surface-500">ID: {p.userID}</p>
                      </div>
                    </Link>
                  ),
                },
                {
                  key: 'contact',
                  header: 'Contact',
                  render: (p) => (
                    <div>
                      <p className="text-surface-700">{p.email}</p>
                    </div>
                  ),
                },
                {
                  key: 'demographics',
                  header: 'Demographics',
                  render: (p) => (
                    <div className="text-sm text-surface-600">
                      <p>DOB: {p.dateOfBirth}</p>
                      <p>Gender: {p.gender}</p>
                    </div>
                  ),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (p) => (
                    <Badge variant={p.isActive ? 'low' : 'high'} dot>
                      {p.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  ),
                },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (p) => (
                    <div className="flex items-center gap-1">
                      <Link to={`/secretary/patients/${p.userID}`}>
                        <Button variant="ghost" size="sm">View</Button>
                      </Link>
                      <Link to={`/secretary/patients/${p.userID}`}>
                        <Button variant="outline" size="sm">Edit</Button>
                      </Link>
                    </div>
                  ),
                },
              ]}
            />

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-surface-200">
                <p className="text-sm text-surface-500">
                  Page {page} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
}