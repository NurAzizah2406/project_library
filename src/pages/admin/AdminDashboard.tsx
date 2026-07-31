import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  BookCopy,
  Users,
  ClipboardList,
  AlertTriangle,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import api from '@/lib/api';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: async () => {
      const res = await api.get('/api/admin/overview');
      return res.data;
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Books',
      value: data?.totalBooks ?? 0,
      icon: BookCopy,
      color: 'from-blue-500 to-blue-700',
      iconColor: 'text-blue-400',
    },
    {
      label: 'Total Users',
      value: data?.totalUsers ?? 0,
      icon: Users,
      color: 'from-violet-500 to-violet-700',
      iconColor: 'text-violet-400',
    },
    {
      label: 'Active Loans',
      value: data?.activeLoans ?? 0,
      icon: ClipboardList,
      color: 'from-amber-500 to-amber-700',
      iconColor: 'text-amber-400',
    },
    {
      label: 'Overdue',
      value: data?.overdueLoans ?? 0,
      icon: AlertTriangle,
      color: 'from-red-500 to-red-700',
      iconColor: 'text-red-400',
    },
  ];

  const topBooks = data?.topBorrowedBooks || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-serif">Dashboard</h1>
        <p className="text-muted mt-1">Library overview & statistics</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="glass-panel rounded-2xl p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}
              >
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-3xl font-bold">{stat.value}</p>
            <p className="text-sm text-muted mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Top Borrowed Books */}
      {topBooks.length > 0 && (
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-xl font-bold font-serif flex items-center gap-2 mb-5">
            <TrendingUp className="w-5 h-5 text-amber-400" />
            Top Borrowed Books
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left py-3 px-4 text-muted font-medium">#</th>
                  <th className="text-left py-3 px-4 text-muted font-medium">
                    Book
                  </th>
                  <th className="text-left py-3 px-4 text-muted font-medium">
                    Author
                  </th>
                  <th className="text-right py-3 px-4 text-muted font-medium">
                    Borrow Count
                  </th>
                </tr>
              </thead>
              <tbody>
                {topBooks.map((book: any, i: number) => (
                  <tr
                    key={book.id}
                    className="border-b border-white/5 last:border-0"
                  >
                    <td className="py-3 px-4 text-muted">{i + 1}</td>
                    <td className="py-3 px-4 font-medium">{book.title}</td>
                    <td className="py-3 px-4 text-muted">
                      {book.author?.name || '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-amber-400">
                      {book.borrowCount || 0}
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
