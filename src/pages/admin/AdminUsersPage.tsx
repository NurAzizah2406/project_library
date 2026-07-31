import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Search, Loader2, UserCheck, Shield } from 'lucide-react';
import api from '@/lib/api';

export default function AdminUsersPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', search, page],
    queryFn: async () => {
      const params: Record<string, any> = { page, limit: 10 };
      if (search) params.q = search;
      const res = await api.get('/api/admin/users', { params });
      return res.data;
    },
  });

  const users = data?.users || data || [];

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
          <Users className="w-8 h-8 text-amber-400" />
          User Management
        </h1>
        <p className="text-muted mt-1">List of registered members</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name, email, or phone..."
          className="w-full pl-11 pr-4 py-3 rounded-xl text-sm"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-2xl">
          <p className="text-muted text-sm">No users found.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="text-left py-3.5 px-4 text-muted font-medium">User</th>
                <th className="text-left py-3.5 px-4 text-muted font-medium">Email</th>
                <th className="text-left py-3.5 px-4 text-muted font-medium">Phone</th>
                <th className="text-left py-3.5 px-4 text-muted font-medium">Role</th>
                <th className="text-left py-3.5 px-4 text-muted font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user: any) => (
                <tr key={user.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.01]">
                  <td className="py-3.5 px-4 font-medium flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-xs font-bold text-white">
                      {user.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    {user.name}
                  </td>
                  <td className="py-3.5 px-4 text-muted">{user.email}</td>
                  <td className="py-3.5 px-4 text-muted">{user.phone || '—'}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${user.role === 'ADMIN' ? 'bg-amber-500/15 text-amber-400' : 'bg-primary/15 text-primary'}`}>
                      {user.role === 'ADMIN' ? <Shield className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                      {user.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-muted">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
