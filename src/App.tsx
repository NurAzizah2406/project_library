import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '@/components/ProtectedRoute';
import UserLayout from '@/layouts/UserLayout';
import AdminLayout from '@/layouts/AdminLayout';

// Auth Pages
import LoginPage from '@/pages/LoginPage';
import RegisterPage from '@/pages/RegisterPage';

// User Pages
import HomePage from '@/pages/user/HomePage';
import BooksPage from '@/pages/user/BooksPage';
import BookDetailPage from '@/pages/user/BookDetailPage';
import CartPage from '@/pages/user/CartPage';
import MyLoansPage from '@/pages/user/MyLoansPage';
import MyReviewsPage from '@/pages/user/MyReviewsPage';
import ProfilePage from '@/pages/user/ProfilePage';

// Admin Pages
import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminBooksPage from '@/pages/admin/AdminBooksPage';
import AdminCategoriesPage from '@/pages/admin/AdminCategoriesPage';
import AdminAuthorsPage from '@/pages/admin/AdminAuthorsPage';
import AdminLoansPage from '@/pages/admin/AdminLoansPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected User Routes */}
        <Route element={<ProtectedRoute requiredRole="USER" />}>
          <Route element={<UserLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/books/:id" element={<BookDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/my-loans" element={<MyLoansPage />} />
            <Route path="/my-reviews" element={<MyReviewsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Protected Admin Routes */}
        <Route element={<ProtectedRoute requiredRole="ADMIN" />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/books" element={<AdminBooksPage />} />
            <Route path="/admin/categories" element={<AdminCategoriesPage />} />
            <Route path="/admin/authors" element={<AdminAuthorsPage />} />
            <Route path="/admin/loans" element={<AdminLoansPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
