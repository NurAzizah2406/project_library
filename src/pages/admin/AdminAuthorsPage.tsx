import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Feather, Plus, Trash2, Edit2, Loader2 } from 'lucide-react';
import api from '@/lib/api';

export default function AdminAuthorsPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [editingAuthor, setEditingAuthor] = useState<any>(null);
  const [error, setError] = useState('');

  const { data: authors, isLoading } = useQuery({
    queryKey: ['authors'],
    queryFn: async () => {
      const res = await api.get('/api/authors');
      return res.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingAuthor) {
        await api.put(`/api/authors/${editingAuthor.id}`, { name, bio });
      } else {
        await api.post('/api/authors', { name, bio });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
      setName('');
      setBio('');
      setEditingAuthor(null);
      setError('');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Operation failed.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/authors/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authors'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Cannot delete author with existing books.');
    },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
          <Feather className="w-8 h-8 text-amber-400" />
          Author Management
        </h1>
        <p className="text-muted mt-1">Manage book authors</p>
      </div>

      {/* Form */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-sm">
          {editingAuthor ? 'Edit Author' : 'Add New Author'}
        </h2>
        {error && (
          <div className="bg-red-500/10 text-red-400 p-3 rounded-xl text-xs">
            {error}
          </div>
        )}
        <div className="space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Author name..."
            className="w-full py-3 px-4 rounded-xl text-sm"
          />
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Author biography (optional)..."
            rows={2}
            className="w-full py-3 px-4 rounded-xl text-sm"
          />
          <div className="flex gap-3">
            <button
              onClick={() => saveMutation.mutate()}
              disabled={!name.trim() || saveMutation.isPending}
              className="px-6 py-3 rounded-xl bg-amber-500 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
            >
              {saveMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              {editingAuthor ? 'Update' : 'Add Author'}
            </button>
            {editingAuthor && (
              <button
                onClick={() => {
                  setEditingAuthor(null);
                  setName('');
                  setBio('');
                }}
                className="px-4 py-3 rounded-xl glass-panel text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="text-left py-3.5 px-4 text-muted font-medium">Name</th>
                <th className="text-left py-3.5 px-4 text-muted font-medium">Bio</th>
                <th className="text-right py-3.5 px-4 text-muted font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {authors?.map((author: any) => (
                <tr key={author.id} className="border-b border-white/5 last:border-0">
                  <td className="py-3 px-4 font-medium">{author.name}</td>
                  <td className="py-3 px-4 text-muted truncate max-w-xs">
                    {author.bio || '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingAuthor(author);
                          setName(author.name);
                          setBio(author.bio || '');
                        }}
                        className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-lg"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete author "${author.name}"?`)) {
                            deleteMutation.mutate(author.id);
                          }
                        }}
                        className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
