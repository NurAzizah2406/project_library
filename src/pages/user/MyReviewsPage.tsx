import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Star,
  Search,
  BookOpen,
  Loader2,
  Trash2,
} from 'lucide-react';
import api from '@/lib/api';
import { useState } from 'react';

export default function MyReviewsPage() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-reviews', search, page],
    queryFn: async () => {
      const params: Record<string, any> = { page, limit: 20 };
      if (search) params.q = search;
      const res = await api.get('/api/me/reviews', { params });
      return res.data;
    },
  });

  const deleteReviewMutation = useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/api/reviews/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-reviews'] });
    },
  });

  const reviews = data?.reviews || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
          <Star className="w-8 h-8 text-amber-400" />
          My Reviews
        </h1>
        <p className="text-muted mt-1">Your book reviews</p>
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
          placeholder="Search reviews..."
          className="w-full pl-11 pr-4 py-3 rounded-xl text-sm"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl">
          <Star className="w-16 h-16 text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">No reviews yet</h3>
          <p className="text-muted text-sm">
            Start reviewing books you've read!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((review: any, i: number) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass-panel rounded-2xl p-5"
            >
              <div className="flex gap-4">
                <div className="w-12 h-16 rounded-lg overflow-hidden bg-secondary/50 flex-shrink-0">
                  {review.book?.coverImage ? (
                    <img
                      src={review.book.coverImage}
                      alt={review.book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BookOpen className="w-4 h-4 text-muted" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/books/${review.book?.id || review.bookId}`}
                    className="font-semibold text-sm hover:text-primary transition-colors"
                  >
                    {review.book?.title || 'Untitled'}
                  </Link>
                  <p className="text-xs text-muted mt-0.5">
                    {review.book?.author?.name || ''}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= review.star
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-gray-600'
                        }`}
                      />
                    ))}
                    <span className="text-xs text-muted ml-2">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {review.comment}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => deleteReviewMutation.mutate(review.id)}
                  disabled={deleteReviewMutation.isPending}
                  className="self-start text-red-400 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {data?.totalPages > page && (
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
