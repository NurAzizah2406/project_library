import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Star,
  BookOpen,
  ShoppingCart,
  Loader2,
  ArrowLeft,
  Calendar,
  Hash,
  Copy,
  MessageSquare,
  Send,
  Trash2,
} from 'lucide-react';
import api from '@/lib/api';
import { useAppSelector } from '@/store/hooks';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { user, token } = useAppSelector((state) => state.auth);

  const [reviewStar, setReviewStar] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [borrowDays, setBorrowDays] = useState(7);
  const [borrowMsg, setBorrowMsg] = useState('');

  const { data: book, isLoading } = useQuery({
    queryKey: ['book', id],
    queryFn: async () => {
      const res = await api.get(`/api/books/${id}`);
      return res.data;
    },
  });

  const { data: reviewsData } = useQuery({
    queryKey: ['reviews', 'book', id],
    queryFn: async () => {
      const res = await api.get(`/api/reviews/book/${id}`, {
        params: { limit: 20 },
      });
      return res.data;
    },
  });

  // Add to cart
  const addToCartMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/api/cart/items', { bookId: Number(id) });
      return res.data;
    },
    onSuccess: () => {
      setBorrowMsg('Added to cart!');
      setTimeout(() => setBorrowMsg(''), 2000);
    },
    onError: (err: any) => {
      setBorrowMsg(err.response?.data?.message || 'Failed to add to cart');
      setTimeout(() => setBorrowMsg(''), 3000);
    },
  });

  // Direct borrow
  const borrowMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/api/loans', {
        bookId: Number(id),
        days: borrowDays,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['book', id] });
      setBorrowMsg('Book borrowed successfully!');
      setTimeout(() => setBorrowMsg(''), 3000);
    },
    onError: (err: any) => {
      setBorrowMsg(err.response?.data?.message || 'Borrow failed');
      setTimeout(() => setBorrowMsg(''), 3000);
    },
  });

  // Submit review
  const reviewMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/api/reviews', {
        bookId: Number(id),
        star: reviewStar,
        comment: reviewComment,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'book', id] });
      queryClient.invalidateQueries({ queryKey: ['book', id] });
      setReviewComment('');
      setReviewStar(5);
    },
  });

  // Delete review
  const deleteReviewMutation = useMutation({
    mutationFn: async (reviewId: number) => {
      await api.delete(`/api/reviews/${reviewId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', 'book', id] });
      queryClient.invalidateQueries({ queryKey: ['book', id] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold">Book not found</h2>
        <Link to="/books" className="text-primary hover:underline mt-2 inline-block">
          Back to Books
        </Link>
      </div>
    );
  }

  const reviews = reviewsData?.reviews || reviewsData || [];

  return (
    <div className="space-y-8">
      {/* Back */}
      <Link
        to="/books"
        className="inline-flex items-center gap-2 text-muted hover:text-foreground transition-colors text-sm"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Books
      </Link>

      {/* Book Detail */}
      <div className="grid grid-cols-1 md:grid-cols-[300px_1fr] gap-8">
        {/* Cover */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="aspect-[3/4] rounded-2xl overflow-hidden glass-panel"
        >
          {book.coverImage ? (
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="flex items-center justify-center h-full bg-secondary/50">
              <BookOpen className="w-16 h-16 text-muted" />
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-5"
        >
          <div>
            <h1 className="text-3xl font-bold font-serif">{book.title}</h1>
            <p className="text-muted mt-1">
              by{' '}
              <span className="text-primary font-medium">
                {book.author?.name || 'Unknown'}
              </span>
            </p>
          </div>

          {/* Rating */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`w-5 h-5 ${
                    s <= Math.round(book.rating || 0)
                      ? 'text-amber-400 fill-amber-400'
                      : 'text-gray-600'
                  }`}
                />
              ))}
            </div>
            <span className="text-sm font-medium">
              {Number(book.rating || 0).toFixed(1)}
            </span>
            <span className="text-sm text-muted">
              ({book.reviewCount || 0} reviews)
            </span>
          </div>

          {/* Meta */}
          <div className="flex flex-wrap gap-4">
            {book.category && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
                {book.category.name}
              </span>
            )}
            {book.isbn && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <Hash className="w-3 h-3" /> ISBN: {book.isbn}
              </span>
            )}
            {book.publishedYear && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                <Calendar className="w-3 h-3" /> {book.publishedYear}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs text-muted">
              <Copy className="w-3 h-3" /> {book.availableCopies}/{book.totalCopies}{' '}
              copies available
            </span>
          </div>

          {/* Description */}
          {book.description && (
            <div>
              <h3 className="font-semibold text-sm mb-2">Description</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {book.description}
              </p>
            </div>
          )}

          {/* Borrow / Cart Actions */}
          {token && user?.role === 'USER' && (
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="font-semibold text-sm">Borrow this book</h3>
              <div className="flex items-center gap-3">
                <label className="text-xs text-muted">Duration:</label>
                <select
                  value={borrowDays}
                  onChange={(e) => setBorrowDays(Number(e.target.value))}
                  className="py-2 px-3 rounded-xl text-sm w-32"
                >
                  <option value={3}>3 days</option>
                  <option value={5}>5 days</option>
                  <option value={7}>7 days</option>
                  <option value={10}>10 days</option>
                  <option value={14}>14 days</option>
                </select>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => borrowMutation.mutate()}
                  disabled={
                    borrowMutation.isPending || book.availableCopies <= 0
                  }
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {borrowMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <BookOpen className="w-4 h-4" />
                  )}
                  Borrow Now
                </button>
                <button
                  onClick={() => addToCartMutation.mutate()}
                  disabled={
                    addToCartMutation.isPending || book.availableCopies <= 0
                  }
                  className="px-5 py-3 rounded-xl glass-panel text-sm font-medium hover:bg-white/5 transition disabled:opacity-50 flex items-center gap-2"
                >
                  {addToCartMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShoppingCart className="w-4 h-4" />
                  )}
                  Add to Cart
                </button>
              </div>
              {borrowMsg && (
                <p className="text-xs text-center text-green-400">{borrowMsg}</p>
              )}
            </div>
          )}
        </motion.div>
      </div>

      {/* Reviews Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold font-serif flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-primary" />
          Reviews
        </h2>

        {/* Write Review */}
        {token && user?.role === 'USER' && (
          <div className="glass-panel rounded-2xl p-5 space-y-4">
            <h3 className="font-semibold text-sm">Write a Review</h3>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted mr-1">Rating:</span>
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setReviewStar(s)}
                  className="focus:outline-none"
                >
                  <Star
                    className={`w-6 h-6 transition-colors ${
                      s <= reviewStar
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-gray-600 hover:text-amber-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your thoughts..."
                className="flex-1 py-3 px-4 rounded-xl text-sm"
              />
              <button
                onClick={() => reviewMutation.mutate()}
                disabled={reviewMutation.isPending}
                className="px-5 py-3 rounded-xl bg-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 flex items-center gap-2"
              >
                {reviewMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                Post
              </button>
            </div>
          </div>
        )}

        {/* Review List */}
        {reviews.length === 0 ? (
          <p className="text-muted text-sm text-center py-8">
            No reviews yet. Be the first to review!
          </p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel rounded-2xl p-5"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center text-sm font-bold">
                      {review.user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-medium">
                        {review.user?.name || 'Anonymous'}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-3 h-3 ${
                              s <= review.star
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </span>
                    {user && review.userId === user.id && (
                      <button
                        onClick={() => deleteReviewMutation.mutate(review.id)}
                        className="text-red-400 hover:text-red-300 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                {review.comment && (
                  <p className="text-sm text-muted-foreground mt-3">
                    {review.comment}
                  </p>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
