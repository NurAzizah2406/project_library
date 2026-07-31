import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ClipboardList,
  Search,
  Loader2,
  Clock,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import api from '@/lib/api';

const statusFilters = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'returned', label: 'Returned' },
  { value: 'overdue', label: 'Overdue' },
];

export default function AdminLoansPage() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'loans', status, search, page],
    queryFn: async () => {
      const params: Record<string, any> = { status, page, limit: 10 };
      if (search) params.q = search;
      const res = await api.get('/api/admin/loans', { params });
      return res.data;
    },
  });

  const returnLoanMutation = useMutation({
    mutationFn: async (loanId: number) => {
      await api.patch(`/api/loans/${loanId}/return`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'loans'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'overview'] });
    },
  });

  const loans = data?.loans || [];
  const totalPages = data?.totalPages || 1;

  const getStatusBadge = (st: string) => {
    switch (st?.toLowerCase()) {
      case 'active':
      case 'borrowed':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400">
            <Clock className="w-3 h-3" /> Active
          </span>
        );
      case 'returned':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-green-500/15 text-green-400">
            <CheckCircle className="w-3 h-3" /> Returned
          </span>
        );
      case 'overdue':
      case 'late':
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-red-500/15 text-red-400">
            <AlertTriangle className="w-3 h-3" /> Overdue
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-gray-500/15 text-gray-400">
            {st}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
          <ClipboardList className="w-8 h-8 text-amber-400" />
          Loans Management
        </h1>
        <p className="text-muted mt-1">Track and manage all member borrowings</p>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex gap-2 flex-wrap">
          {statusFilters.map((sf) => (
            <button
              key={sf.value}
              onClick={() => {
                setStatus(sf.value);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                status === sf.value
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  : 'glass-panel text-muted hover:text-foreground'
              }`}
            >
              {sf.label}
            </button>
          ))}
        </div>
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search book or borrower name..."
            className="w-full pl-11 pr-4 py-2 rounded-xl text-sm"
          />
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        </div>
      ) : loans.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-2xl">
          <p className="text-muted text-sm">No loans found.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Borrower</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Book</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Borrowed At</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Due Date</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Status</th>
                  <th className="text-right py-3.5 px-4 text-muted font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((loan: any) => (
                  <tr key={loan.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.01]">
                    <td className="py-3.5 px-4 font-medium">
                      {loan.borrower?.name || loan.user?.name || '—'}
                    </td>
                    <td className="py-3.5 px-4">{loan.book?.title || '—'}</td>
                    <td className="py-3.5 px-4 text-muted">
                      {loan.borrowedAt ? new Date(loan.borrowedAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-muted">
                      {new Date(loan.dueAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      {getStatusBadge(loan.displayStatus || loan.status)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {(loan.displayStatus === 'BORROWED' ||
                        loan.status === 'BORROWED' ||
                        loan.displayStatus === 'Active' ||
                        loan.displayStatus === 'Overdue' ||
                        loan.status === 'LATE') && (
                        <button
                          onClick={() => returnLoanMutation.mutate(loan.id)}
                          disabled={returnLoanMutation.isPending}
                          className="px-3 py-1.5 rounded-lg bg-green-500/15 text-green-400 text-xs font-medium hover:bg-green-500/25 transition inline-flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" /> Mark Returned
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
