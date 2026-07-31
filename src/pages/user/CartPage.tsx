import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ShoppingCart,
  Trash2,
  BookOpen,
  Loader2,
  Calendar,
  ArrowRight,
  X,
} from 'lucide-react';
import api from '@/lib/api';

export default function CartPage() {
  const queryClient = useQueryClient();
  const [borrowDays, setBorrowDays] = useState(3);
  const [checkoutMsg, setCheckoutMsg] = useState('');

  const { data: cartData, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: async () => {
      const res = await api.get('/api/cart');
      return res.data;
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: async (itemId: number) => {
      await api.delete(`/api/cart/items/${itemId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      await api.delete('/api/cart');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async () => {
      const itemIds = cartData?.items?.map((item: any) => item.id) || [];
      const res = await api.post('/api/loans/from-cart', {
        itemIds,
        days: borrowDays,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['my-loans'] });
      const count = data?.loans?.length || 0;
      setCheckoutMsg(
        `Successfully borrowed ${count} book(s)! Check "My Loans" page.`
      );
    },
    onError: (err: any) => {
      setCheckoutMsg(err.response?.data?.message || 'Checkout failed');
    },
  });

  const items = cartData?.items || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-serif flex items-center gap-3">
            <ShoppingCart className="w-8 h-8 text-primary" />
            My Cart
          </h1>
          <p className="text-muted mt-1">{items.length} item(s) in your cart</p>
        </div>
        {items.length > 0 && (
          <button
            onClick={() => clearCartMutation.mutate()}
            disabled={clearCartMutation.isPending}
            className="text-sm text-red-400 hover:text-red-300 flex items-center gap-1"
          >
            <X className="w-4 h-4" /> Clear All
          </button>
        )}
      </div>

      {checkoutMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 text-sm text-green-400"
        >
          {checkoutMsg}
        </motion.div>
      )}

      {items.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl">
          <ShoppingCart className="w-16 h-16 text-muted mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-1">Your cart is empty</h3>
          <p className="text-muted text-sm mb-6">
            Browse our collection and add books to your cart.
          </p>
          <Link
            to="/books"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-semibold text-sm"
          >
            Browse Books <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Cart Items */}
          <div className="space-y-3">
            {items.map((item: any, i: number) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-panel rounded-2xl p-4 flex gap-4"
              >
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-secondary/50 flex-shrink-0">
                  {item.book?.coverImage ? (
                    <img
                      src={item.book.coverImage}
                      alt={item.book.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <BookOpen className="w-6 h-6 text-muted" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/books/${item.bookId}`}
                    className="font-semibold text-sm hover:text-primary transition-colors truncate block"
                  >
                    {item.book?.title || 'Untitled'}
                  </Link>
                  <p className="text-xs text-muted mt-1">
                    {item.book?.author?.name || 'Unknown Author'}
                  </p>
                  {item.book?.category?.name && (
                    <span className="inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                      {item.book.category.name}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => removeItemMutation.mutate(item.id)}
                  disabled={removeItemMutation.isPending}
                  className="text-red-400 hover:text-red-300 self-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>

          {/* Checkout */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h3 className="font-semibold">Checkout</h3>
            <div className="flex items-center gap-3">
              <Calendar className="w-4 h-4 text-muted" />
              <label className="text-sm text-muted">Borrow Duration:</label>
              <select
                value={borrowDays}
                onChange={(e) => setBorrowDays(Number(e.target.value))}
                className="py-2 px-3 rounded-xl text-sm w-32"
              >
                <option value={3}>3 days</option>
                <option value={5}>5 days</option>
                <option value={10}>10 days</option>
              </select>
            </div>
            <button
              onClick={() => checkoutMutation.mutate()}
              disabled={checkoutMutation.isPending}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {checkoutMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ShoppingCart className="w-4 h-4" />
              )}
              Confirm & Borrow ({items.length} book{items.length > 1 ? 's' : ''})
            </button>
          </div>
        </>
      )}
    </div>
  );
}
