import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ClipboardList,
  BookOpen,
  Loader2,
  Clock,
  CheckCircle,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react';
import api from '@/lib/api';

const statusTabs = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'returned', label: 'Returned' },
  { value: 'overdue', label: 'Overdue' },
];

export default function MyLoansPage() {
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-loans', status, page],
    queryFn: async () => {
      const res = await api.get('/api/loans/my', {
        params: { status, page, limit: 10 },
      });
      return res.data;
    },
  });

  const returnMutation = useMutation({
    mutationFn: async (loanId: number) => {
      await api.patch(`/api/loans/${loanId}/return`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-loans'] });
    },
  });

  const loans = data?.loans || [];
  const totalPages = data?.totalPages || 1;

  const getStatusStyle = (displayStatus: string) => {
    switch (displayStatus?.toLowerCase()) {
      case 'borrowed':
      case 'active':
        return {
          bg: 'bg-blue-500/15',
          text: 'text-blue-400',
          icon: Clock,
        };
      case 'returned':
        return {
          bg: 'bg-green-500/15',
          text: 'text-green-400',
          icon: CheckCircle,
        };
      case 'overdue':
      case 'late':
        return {
          bg: 'bg-red-500/15',
          text: 'text-red-400',
          icon: AlertTriangle,
        };
      default:
        return {
          bg: 'bg-gray-500/15',
          text: 'text-gray-400',
          icon: Clock,
        };
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
          <ClipboardList className="w-8 h-8 text-primary" />
          My Loans
        </h1>
        <p className="text-muted mt-1">Track your borrowed books</p>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 flex-wrap">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setStatus(tab.value);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              status === tab.value
                ? 'bg-primary/15 text-primary border border-primary/30'
                : 'glass-panel text-muted-foreground hover:text-foreground hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loans List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : loans.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl">
          <ClipboardList className="w-16 h-16 text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No loans found</h3>
          <p className="text-muted text-sm">
            {status === 'all'
              ? "You haven't borrowed any books yet."
              : `No ${status} loans.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {loans.map((loan: any, i: number) => {
            const st = getStatusStyle(loan.displayStatus || loan.status);
            const StatusIcon = st.icon;
            return (
              <motion.div
                key={loan.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-panel rounded-2xl p-4 flex gap-4"
              >
                <div className="w-14 h-18 rounded-xl overflow-hidden bg-secondary/50 flex-shrink-0">
                  {loan.book?.coverImage ? (
                    <img
                      src={loan.book.coverImage}
                      alt={loan.book?.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BookOpen className="w-5 h-5 text-muted" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/books/${loan.book?.id || loan.bookId}`}
                    className="font-semibold text-sm hover:text-primary transition-colors truncate block"
                  >
                    {loan.book?.title || 'Untitled'}
                  </Link>
                  <p className="text-xs text-muted mt-1">
                    {loan.book?.author?.name || ''}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 mt-2">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${st.bg} ${st.text}`}
                    >
                      <StatusIcon className="w-3 h-3" />
                      {loan.displayStatus || loan.status}
                    </span>
                    <span className="text-[11px] text-muted">
                      Due: {new Date(loan.dueAt).toLocaleDateString()}
                    </span>
                    {loan.durationDays && (
                      <span className="text-[11px] text-muted">
                        ({loan.durationDays} days)
                      </span>
                    )}
                  </div>
                </div>
                {(loan.displayStatus === 'BORROWED' ||
                  loan.status === 'BORROWED' ||
                  loan.displayStatus === 'Active' ||
                  loan.displayStatus === 'Overdue' ||
                  loan.status === 'LATE') && (
                  <button
                    onClick={() => returnMutation.mutate(loan.id)}
                    disabled={returnMutation.isPending}
                    className="self-center px-4 py-2 rounded-xl bg-green-500/15 text-green-400 text-xs font-medium hover:bg-green-500/25 transition flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Return
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Load More */}
      {page < totalPages && (
        <div className="text-center pt-4">
          <button
            onClick={() => setPage((p) => p + 1)}
            className="px-6 py-3 rounded-xl glass-panel text-sm font-medium text-primary hover:bg-white/5 transition"
          >
            Load More
          </button>
        </div>
      )}
    </div>
  );
}
