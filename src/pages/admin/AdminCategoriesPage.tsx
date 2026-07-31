import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Tags, Plus, Trash2, Edit2, Loader2 } from 'lucide-react';
import api from '@/lib/api';

export default function AdminCategoriesPage() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [error, setError] = useState('');

  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/api/categories');
      return res.data;
    },
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingCategory) {
        await api.put(`/api/categories/${editingCategory.id}`, { name });
      } else {
        await api.post('/api/categories', { name });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setName('');
      setEditingCategory(null);
      setError('');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Operation failed.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Cannot delete category with active books.');
    },
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
          <Tags className="w-8 h-8 text-amber-400" />
          Category Management
        </h1>
        <p className="text-muted mt-1">Manage book categories</p>
      </div>

      {/* Add / Edit Form */}
      <div className="glass-panel rounded-2xl p-6 space-y-4">
        <h2 className="font-semibold text-sm">
          {editingCategory ? 'Edit Category' : 'Add New Category'}
        </h2>
        {error && (
          <div className="bg-red-500/10 text-red-400 p-3 rounded-xl text-xs">
            {error}
          </div>
        )}
        <div className="flex gap-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Category name..."
            className="flex-1 py-3 px-4 rounded-xl text-sm"
          />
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
            {editingCategory ? 'Update' : 'Add'}
          </button>
          {editingCategory && (
            <button
              onClick={() => {
                setEditingCategory(null);
                setName('');
              }}
              className="px-4 py-3 rounded-xl glass-panel text-sm"
            >
              Cancel
            </button>
          )}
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
                <th className="text-left py-3.5 px-4 text-muted font-medium">ID</th>
                <th className="text-left py-3.5 px-4 text-muted font-medium">Name</th>
                <th className="text-right py-3.5 px-4 text-muted font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories?.map((cat: any) => (
                <tr key={cat.id} className="border-b border-white/5 last:border-0">
                  <td className="py-3 px-4 text-muted">#{cat.id}</td>
                  <td className="py-3 px-4 font-medium">{cat.name}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingCategory(cat);
                          setName(cat.name);
                        }}
                        className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-lg"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete category "${cat.name}"?`)) {
                            deleteMutation.mutate(cat.id);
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
