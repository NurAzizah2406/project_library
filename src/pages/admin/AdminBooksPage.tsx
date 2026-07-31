import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  BookCopy,
  Plus,
  Search,
  Loader2,
  Trash2,
  Edit2,
  X,
  BookOpen,
} from 'lucide-react';
import api from '@/lib/api';

export default function AdminBooksPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState<any>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [isbn, setIsbn] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [description, setDescription] = useState('');
  const [publishedYear, setPublishedYear] = useState('');
  const [totalCopies, setTotalCopies] = useState('5');
  const [availableCopies, setAvailableCopies] = useState('5');
  const [coverImage, setCoverImage] = useState('');
  const [error, setError] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'books', page, search],
    queryFn: async () => {
      const params: Record<string, any> = { page, limit: 10 };
      if (search) params.q = search;
      const res = await api.get('/api/admin/books', { params });
      return res.data;
    },
  });

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/api/categories');
      return res.data;
    },
  });

  const openCreateModal = () => {
    setEditingBook(null);
    setTitle('');
    setIsbn('');
    setCategoryId('');
    setAuthorName('');
    setDescription('');
    setPublishedYear('');
    setTotalCopies('5');
    setAvailableCopies('5');
    setCoverImage('');
    setError('');
    setShowModal(true);
  };

  const openEditModal = (book: any) => {
    setEditingBook(book);
    setTitle(book.title || '');
    setIsbn(book.isbn || '');
    setCategoryId(book.categoryId ? String(book.categoryId) : '');
    setAuthorName(book.author?.name || '');
    setDescription(book.description || '');
    setPublishedYear(book.publishedYear ? String(book.publishedYear) : '');
    setTotalCopies(book.totalCopies ? String(book.totalCopies) : '5');
    setAvailableCopies(book.availableCopies ? String(book.availableCopies) : '5');
    setCoverImage(book.coverImage || '');
    setError('');
    setShowModal(true);
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload: any = {
        title,
        isbn,
        categoryId: Number(categoryId),
        authorName: authorName || 'Unknown',
        description,
        publishedYear: publishedYear ? Number(publishedYear) : undefined,
        totalCopies: Number(totalCopies),
        availableCopies: Number(availableCopies),
        coverImage,
      };

      if (editingBook) {
        await api.put(`/api/books/${editingBook.id}`, payload);
      } else {
        await api.post('/api/books', payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
      setShowModal(false);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Operation failed.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (bookId: number) => {
      await api.delete(`/api/books/${bookId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'books'] });
      queryClient.invalidateQueries({ queryKey: ['books'] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || 'Failed to delete book.');
    },
  });

  const books = data?.books || [];
  const totalPages = data?.totalPages || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
            <BookCopy className="w-8 h-8 text-amber-400" />
            Book Management
          </h1>
          <p className="text-muted mt-1">Manage library inventory</p>
        </div>
        <button
          onClick={openCreateModal}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white font-semibold text-sm hover:opacity-90 transition flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add New Book
        </button>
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
          placeholder="Search by title..."
          className="w-full pl-11 pr-4 py-3 rounded-xl text-sm"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-16 glass-panel rounded-2xl">
          <BookOpen className="w-12 h-12 text-muted mx-auto mb-3" />
          <p className="text-muted text-sm">No books found.</p>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Cover</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Title</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Author</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Category</th>
                  <th className="text-left py-3.5 px-4 text-muted font-medium">Copies</th>
                  <th className="text-right py-3.5 px-4 text-muted font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book: any) => (
                  <tr key={book.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.01]">
                    <td className="py-3 px-4">
                      <div className="w-10 h-14 rounded-lg overflow-hidden bg-secondary/50">
                        {book.coverImage ? (
                          <img src={book.coverImage} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <BookOpen className="w-4 h-4 text-muted" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-medium max-w-xs truncate">{book.title}</td>
                    <td className="py-3 px-4 text-muted">{book.author?.name || '—'}</td>
                    <td className="py-3 px-4 text-muted">{book.category?.name || '—'}</td>
                    <td className="py-3 px-4">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${book.availableCopies > 0 ? 'bg-green-500/15 text-green-400' : 'bg-red-500/15 text-red-400'}`}>
                        {book.availableCopies} / {book.totalCopies}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(book)}
                          className="p-2 text-amber-400 hover:bg-amber-500/10 rounded-lg transition"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Delete "${book.title}"?`)) {
                              deleteMutation.mutate(book.id);
                            }
                          }}
                          className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition"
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
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-panel-heavy rounded-2xl max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h2 className="text-lg font-bold font-serif">
                {editingBook ? 'Edit Book' : 'Add New Book'}
              </h2>
              <button onClick={() => setShowModal(false)} className="text-muted hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-2 rounded-xl text-xs">
                {error}
              </div>
            )}

            <div className="space-y-3 text-sm">
              <div>
                <label className="text-xs text-muted mb-1 block">Title *</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full py-2.5 px-3 rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">ISBN *</label>
                <input value={isbn} onChange={(e) => setIsbn(e.target.value)} required className="w-full py-2.5 px-3 rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Category *</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="w-full py-2.5 px-3 rounded-xl">
                  <option value="">Select Category</option>
                  {categories?.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Author Name</label>
                <input value={authorName} onChange={(e) => setAuthorName(e.target.value)} className="w-full py-2.5 px-3 rounded-xl" placeholder="Author name..." />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted mb-1 block">Total Copies</label>
                  <input type="number" value={totalCopies} onChange={(e) => setTotalCopies(e.target.value)} className="w-full py-2.5 px-3 rounded-xl" />
                </div>
                <div>
                  <label className="text-xs text-muted mb-1 block">Available Copies</label>
                  <input type="number" value={availableCopies} onChange={(e) => setAvailableCopies(e.target.value)} className="w-full py-2.5 px-3 rounded-xl" />
                </div>
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Cover Image URL</label>
                <input value={coverImage} onChange={(e) => setCoverImage(e.target.value)} placeholder="https://..." className="w-full py-2.5 px-3 rounded-xl" />
              </div>
              <div>
                <label className="text-xs text-muted mb-1 block">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full py-2.5 px-3 rounded-xl" />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => saveMutation.mutate()}
                disabled={saveMutation.isPending}
                className="flex-1 py-3 rounded-xl bg-amber-500 text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingBook ? 'Update Book' : 'Create Book'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
