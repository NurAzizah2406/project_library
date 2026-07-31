import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  BookOpen,
  Star,
  Loader2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import api from '@/lib/api';

export default function BooksPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [showFilters, setShowFilters] = useState(false);

  const page = Number(searchParams.get('page') || '1');
  const categoryId = searchParams.get('categoryId') || '';
  const authorId = searchParams.get('authorId') || '';
  const minRating = searchParams.get('minRating') || '';
  const q = searchParams.get('q') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['books', { page, categoryId, authorId, minRating, q }],
    queryFn: async () => {
      const params: Record<string, any> = { page, limit: 12 };
      if (q) params.q = q;
      if (categoryId) params.categoryId = Number(categoryId);
      if (authorId) params.authorId = Number(authorId);
      if (minRating) params.minRating = Number(minRating);
      const res = await api.get('/api/books', { params });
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (search) params.set('q', search);
    else params.delete('q');
    params.set('page', '1');
    setSearchParams(params);
  };

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  };

  const goToPage = (p: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(p));
    setSearchParams(params);
  };

  const totalPages = data?.totalPages || 1;
  const hasActiveFilter = categoryId || authorId || minRating;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-serif">Browse Books</h1>
        <p className="text-muted mt-1">
          Explore our collection of {data?.total || 0} books
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
          <input
            id="books-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title..."
            className="w-full pl-11 pr-4 py-3 rounded-xl text-sm"
          />
        </form>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium transition-all ${
            showFilters || hasActiveFilter
              ? 'bg-primary/15 text-primary border border-primary/30'
              : 'glass-panel text-muted-foreground hover:text-foreground'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {hasActiveFilter && (
            <span className="w-2 h-2 rounded-full bg-primary" />
          )}
        </button>
      </div>

      {/* Filter Panel */}
      {showFilters && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="glass-panel rounded-2xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Filter Options</h3>
            {hasActiveFilter && (
              <button
                onClick={() => {
                  setSearchParams(new URLSearchParams());
                  setSearch('');
                }}
                className="text-xs text-red-400 hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear all
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Category */}
            <div>
              <label className="text-xs text-muted mb-1.5 block">Category</label>
              <select
                value={categoryId}
                onChange={(e) => updateParam('categoryId', e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl text-sm"
              >
                <option value="">All Categories</option>
                {categories?.map((cat: any) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            {/* Min Rating */}
            <div>
              <label className="text-xs text-muted mb-1.5 block">
                Minimum Rating
              </label>
              <select
                value={minRating}
                onChange={(e) => updateParam('minRating', e.target.value)}
                className="w-full py-2.5 px-3 rounded-xl text-sm"
              >
                <option value="">Any Rating</option>
                <option value="4">⭐ 4 & above</option>
                <option value="3">⭐ 3 & above</option>
                <option value="2">⭐ 2 & above</option>
                <option value="1">⭐ 1 & above</option>
              </select>
            </div>
          </div>
        </motion.div>
      )}

      {/* Books Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : data?.books?.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No books found</h3>
          <p className="text-muted text-sm">
            Try adjusting your search or filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 md:gap-6">
          {data?.books?.map((book: any, i: number) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
            >
              <Link
                to={`/books/${book.id}`}
                className="group block glass-panel rounded-2xl overflow-hidden hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="aspect-[3/4] bg-secondary/50 relative overflow-hidden">
                  {book.coverImage ? (
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BookOpen className="w-12 h-12 text-muted" />
                    </div>
                  )}
                  {book.rating > 0 && (
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm rounded-lg px-2 py-1 flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                      <span className="text-xs font-medium">
                        {Number(book.rating).toFixed(1)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                    {book.title}
                  </h3>
                  <p className="text-xs text-muted mt-1 truncate">
                    {book.author?.name || 'Unknown Author'}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        book.availableCopies > 0
                          ? 'bg-green-500/15 text-green-400'
                          : 'bg-red-500/15 text-red-400'
                      }`}
                    >
                      {book.availableCopies > 0
                        ? `${book.availableCopies} available`
                        : 'Unavailable'}
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="p-2 rounded-lg glass-panel disabled:opacity-30 hover:bg-white/5 transition"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
            let pNum: number;
            if (totalPages <= 7) {
              pNum = i + 1;
            } else if (page <= 4) {
              pNum = i + 1;
            } else if (page >= totalPages - 3) {
              pNum = totalPages - 6 + i;
            } else {
              pNum = page - 3 + i;
            }
            return (
              <button
                key={pNum}
                onClick={() => goToPage(pNum)}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition ${
                  pNum === page
                    ? 'bg-primary text-white'
                    : 'glass-panel text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
              >
                {pNum}
              </button>
            );
          })}
          <button
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            className="p-2 rounded-lg glass-panel disabled:opacity-30 hover:bg-white/5 transition"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
