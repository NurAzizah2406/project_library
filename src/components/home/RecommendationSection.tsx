import { useState, useEffect } from "react";
import BookCard from "./BookCard";
import api from '@/lib/api';

export default function RecommendationSection() {
  const [books, setBooks] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    setLoading(true);
    try {
      const res = await api.get('/api/books/recommend', { params: { page: 1, limit: 10 } });
      setBooks(res.data?.data?.books || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await api.get('/api/books/recommend', { params: { page: nextPage, limit: 10 } });
      const newBooks = res.data?.data?.books || [];
      if (newBooks.length > 0) {
        setBooks((prev) => [...prev, ...newBooks]);
        setPage(nextPage);
      }
    } catch (e) {
      console.error(e);
    }
    setLoadingMore(false);
  };

  if (loading) {
    return (
      <section className="w-full py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-neutral-900 mb-8 font-serif">Recommendation</h2>
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </section>
    );
  }

  if (books.length === 0) return null;

  return (
    <section className="w-full py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-neutral-900 mb-8 font-serif">Recommendation</h2>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
        
        <div className="mt-12 flex justify-center">
          <button 
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="px-8 py-3 rounded-full border-2 border-neutral-200 text-neutral-700 font-bold hover:border-primary hover:text-primary transition-colors disabled:opacity-50"
          >
            {loadingMore ? "Loading..." : "Load More"}
          </button>
        </div>
      </div>
    </section>
  );
}
