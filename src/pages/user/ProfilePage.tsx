import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Phone,
  BookOpen,
  ClipboardList,
  Loader2,
  Camera,
  Save,
} from 'lucide-react';
import api from '@/lib/api';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { updateUser } from '@/store/authSlice';

export default function ProfilePage() {
  const { user: reduxUser } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const { data: profile, isLoading } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const res = await api.get('/api/me');
      return res.data;
    },
  });

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const updateMutation = useMutation({
    mutationFn: async (data: { name: string; phone?: string }) => {
      const res = await api.patch('/api/me', data, {
        headers: { 'Content-Type': 'application/json' },
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['me'] });
      if (data.user || data) {
        const updatedUser = data.user || data;
        dispatch(
          updateUser({
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            phone: updatedUser.phone,
            profilePhoto: updatedUser.profilePhoto,
          })
        );
      }
      setEditing(false);
    },
  });

  const startEditing = () => {
    setName(profile?.name || reduxUser?.name || '');
    setPhone(profile?.phone || reduxUser?.phone || '');
    setEditing(true);
  };

  const handleSave = () => {
    const payload: { name: string; phone?: string } = { name };
    if (phone.trim()) payload.phone = phone.trim();
    updateMutation.mutate(payload);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const data = profile || {};
  const stats = data.stats || data;

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-3xl p-8 text-center"
      >
        <div className="relative inline-block mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl font-bold text-white overflow-hidden">
            {data.profilePhoto ? (
              <img
                src={data.profilePhoto}
                alt={data.name}
                className="w-full h-full object-cover"
              />
            ) : (
              data.name?.charAt(0)?.toUpperCase() || 'U'
            )}
          </div>
        </div>
        <h1 className="text-2xl font-bold font-serif">{data.name}</h1>
        <p className="text-muted mt-1">{data.email}</p>
        {data.phone && (
          <p className="text-muted text-sm mt-0.5">{data.phone}</p>
        )}
        <span className="inline-block mt-3 text-xs font-semibold tracking-wider uppercase bg-primary/15 text-primary px-3 py-1 rounded-full">
          {data.role || 'USER'}
        </span>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: 'Total Borrowed',
            value: stats.totalLoans ?? stats.totalBorrowed ?? 0,
            icon: BookOpen,
            color: 'text-primary',
          },
          {
            label: 'Active',
            value: stats.activeLoans ?? stats.active ?? 0,
            icon: ClipboardList,
            color: 'text-blue-400',
          },
          {
            label: 'Returned',
            value: stats.returnedLoans ?? stats.returned ?? 0,
            icon: ClipboardList,
            color: 'text-green-400',
          },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-2xl p-5 text-center"
          >
            <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-2`} />
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-xs text-muted mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Edit Profile */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-2xl p-6"
      >
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-semibold font-serif text-lg">Profile Details</h2>
          {!editing && (
            <button
              onClick={startEditing}
              className="text-sm text-primary hover:underline"
            >
              Edit
            </button>
          )}
        </div>

        {editing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-muted mb-1.5">Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm text-muted mb-1.5">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl text-sm"
                  placeholder="08xxxxxxxxxx"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSave}
                disabled={updateMutation.isPending}
                className="flex-1 py-3 rounded-xl bg-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {updateMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </button>
              <button
                onClick={() => setEditing(false)}
                className="px-5 py-3 rounded-xl glass-panel text-sm font-medium hover:bg-white/5"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-muted" />
              <div>
                <p className="text-xs text-muted">Name</p>
                <p className="text-sm font-medium">{data.name || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-muted" />
              <div>
                <p className="text-xs text-muted">Email</p>
                <p className="text-sm font-medium">{data.email || '—'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-4 h-4 text-muted" />
              <div>
                <p className="text-xs text-muted">Phone</p>
                <p className="text-sm font-medium">{data.phone || '—'}</p>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
