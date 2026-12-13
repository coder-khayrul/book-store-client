
import MainLayout from '@/Layouts/MainLayout';
import { createBrowserRouter } from 'react-router';

import BookDetailsPage from '@/Pages/BookDetails';
import BooksPage from '@/Pages/Books';
import CartPage from '@/Pages/Cart';
import AuthorsPage from '@/Pages/Authors';
import CategoriesPage from '@/Pages/Categories';
import AdminDashboardPage from '@/Pages/AdminDashboard';
import DashboardPage from '@/Pages/Dashboard';
import Home from '@/Pages/Home';
import LoginPage from '@/Pages/Login';
import ProfilePage from '@/Pages/Profile';
import RegisterPage from '@/Pages/Register';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: MainLayout,
    children: [
      { index: true, Component: Home },
      { path: 'books', Component: BooksPage },
      { path: 'books/:id', Component: BookDetailsPage },
      { path: 'authors', Component: AuthorsPage },
      { path: 'categories', Component: CategoriesPage },
      { path: 'cart', Component: CartPage },
      { path: 'dashboard', Component: DashboardPage },
      { path: 'admin', Component: AdminDashboardPage },
      { path: 'login', Component: LoginPage },
      { path: 'register', Component: RegisterPage },
      { path: 'profile', Component: ProfilePage },
    ],
  },
]);