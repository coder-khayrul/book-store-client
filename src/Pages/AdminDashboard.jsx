import { useContext, useEffect, useMemo, useState } from 'react';
import {
  FiAlertCircle,
  FiBarChart2,
  FiBox,
  FiBookOpen,
  FiCheck,
  FiDollarSign,
  FiEdit2,
  FiGrid,
  FiPackage,
  FiPlus,
  FiSearch,
  FiShield,
  FiTag,
  FiTrash2,
  FiTrendingUp,
  FiUser,
  FiUsers,
} from 'react-icons/fi';
import { Link, Navigate } from 'react-router';
import Swal from 'sweetalert2';

import { Button } from '@/Components/ui/button';
import { AuthContext } from '@/context/AuthContext';
import { useBooks } from '@/context/useBooks';
import { fetchAuthors } from '@/data/authors';
import {
  checkAdminAccess,
  createAdminAuthor,
  createAdminBook,
  createAdminCategory,
  deleteAdminBook,
  deleteAdminAuthor,
  deleteAdminCategory,
  editAdminBook,
  editAdminAuthor,
  editAdminCategory,
  fetchAdminBooks,
  fetchAdminCategories,
  fetchAdminCustomers,
  fetchAdminOrders,
  updateAdminInventory,
  updateAdminOrder,
} from '@/data/admin';

const dashboardSections = [
  { id: 'overview', label: 'Overview', icon: FiGrid },
  { id: 'analytics', label: 'Analytics', icon: FiBarChart2 },
  { id: 'orders', label: 'Orders', icon: FiPackage },
  { id: 'books', label: 'Books', icon: FiBookOpen },
  { id: 'inventory', label: 'Inventory', icon: FiBox },
  { id: 'categories', label: 'Categories', icon: FiTag },
  { id: 'authors', label: 'Authors', icon: FiUser },
  { id: 'customers', label: 'Customers', icon: FiUsers },
];
const orderStatuses = ['Pending', 'Processing', 'Delivered', 'Cancelled'];
const paymentStatuses = ['Pending', 'Paid', 'Refunded'];

function formatOrderDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString();
}

function formatCurrency(value) {
  return `৳${Number(value).toFixed(2)}`;
}

function SalesAnalytics({ orders }) {
  const analytics = useMemo(() => {
    const paidOrders = orders.filter(
      (order) => String(order.paymentStatus || '').toLowerCase() === 'paid',
    );
    const paidRevenue = paidOrders.reduce(
      (total, order) => total + Number(order.totalAmount || 0),
      0,
    );
    const paidBookSales = new Map();
    paidOrders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const quantity = Number(item.quantity);
        if (!Number.isSafeInteger(quantity) || quantity < 1) return;
        const key = String(item.bookId);
        const existing = paidBookSales.get(key) || {
          title: item.title || 'Book',
          quantity: 0,
        };
        existing.quantity += quantity;
        paidBookSales.set(key, existing);
      });
    });

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - 5 + index);
      return {
        key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
        label: date.toLocaleDateString(undefined, { month: 'short' }),
        revenue: 0,
      };
    });
    const monthsByKey = new Map(months.map((month) => [month.key, month]));
    paidOrders.forEach((order) => {
      const date = new Date(order.paymentDate || order.orderDate);
      if (Number.isNaN(date.getTime())) return;
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const month = monthsByKey.get(key);
      if (month) month.revenue += Number(order.totalAmount || 0);
    });

    const statuses = ['Pending', 'Processing', 'Delivered', 'Cancelled'].map((status) => ({
      name: status,
      count: orders.filter((order) => order.status === status).length,
    }));
    return {
      paidOrders,
      paidRevenue,
      paidBookCount: Array.from(paidBookSales.values())
        .reduce((total, book) => total + book.quantity, 0),
      months,
      statuses,
      topBooks: Array.from(paidBookSales.values())
        .sort((first, second) => second.quantity - first.quantity)
        .slice(0, 5),
    };
  }, [orders]);

  const averageOrderValue = analytics.paidOrders.length
    ? analytics.paidRevenue / analytics.paidOrders.length
    : 0;
  const maximumMonthlyRevenue = Math.max(...analytics.months.map((month) => month.revenue), 1);
  const maximumBookSales = Math.max(...analytics.topBooks.map((book) => book.quantity), 1);
  const orderCount = analytics.statuses.reduce((total, status) => total + status.count, 0);
  const statusColors = {
    Pending: '#f59e0b',
    Processing: '#3b82f6',
    Delivered: '#10b981',
    Cancelled: '#94a3b8',
  };
  let chartPosition = 0;
  const statusSegments = analytics.statuses.map((status) => {
    const start = chartPosition;
    chartPosition += orderCount ? (status.count / orderCount) * 100 : 0;
    return `${statusColors[status.name]} ${start}% ${chartPosition}%`;
  });
  const statusChartStyle = {
    background: orderCount
      ? `conic-gradient(${statusSegments.join(', ')})`
      : '#e2e8f0',
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {[
          { label: 'Paid revenue', value: formatCurrency(analytics.paidRevenue), icon: FiDollarSign, tint: 'bg-emerald-50 text-emerald-700' },
          { label: 'Paid orders', value: analytics.paidOrders.length, icon: FiCheck, tint: 'bg-blue-50 text-blue-700' },
          { label: 'Average paid order', value: formatCurrency(averageOrderValue), icon: FiTrendingUp, tint: 'bg-violet-50 text-violet-700' },
          { label: 'Books sold', value: analytics.paidBookCount, icon: FiBookOpen, tint: 'bg-amber-50 text-amber-800' },
        ].map(({ label, value, icon: Icon, tint }) => (
          <article key={label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-4 text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
          </article>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Paid sales by month</h2>
            <p className="mt-1 text-sm text-slate-500">Last 6 months, based on payment date</p>
          </div>
          <div
            role="img"
            aria-label={`Monthly paid sales: ${analytics.months.map((month) => `${month.label} ${formatCurrency(month.revenue)}`).join(', ')}`}
            className="mt-6 grid h-64 grid-cols-6 items-end gap-2 sm:gap-4"
          >
            {analytics.months.map((month) => (
              <div key={month.key} className="flex h-full min-w-0 flex-col justify-end text-center">
                <p className="mb-2 truncate text-[10px] font-medium text-slate-500 sm:text-xs">
                  {month.revenue ? formatCurrency(month.revenue) : '—'}
                </p>
                <div className="flex h-44 items-end rounded-t-xl bg-slate-50">
                  <div
                    title={`${month.label}: ${formatCurrency(month.revenue)}`}
                    className="w-full rounded-t-xl bg-gradient-to-t from-amber-600 to-amber-400 transition-all"
                    style={{
                      height: month.revenue
                        ? `${Math.max(5, (month.revenue / maximumMonthlyRevenue) * 100)}%`
                        : '0%',
                    }}
                  />
                </div>
                <p className="mt-2 text-xs font-semibold text-slate-600">{month.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Orders by status</h2>
            <p className="mt-1 text-sm text-slate-500">All orders in the store</p>
          </div>
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
            <div
              role="img"
              aria-label={`Order statuses: ${analytics.statuses.map((status) => `${status.name} ${status.count}`).join(', ')}`}
              style={statusChartStyle}
              className="relative flex h-44 w-44 shrink-0 items-center justify-center rounded-full"
            >
              <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white shadow-inner">
                <span className="text-2xl font-bold text-slate-900">{orderCount}</span>
                <span className="text-xs text-slate-500">orders</span>
              </div>
            </div>
            <div className="w-full max-w-xs space-y-3">
              {analytics.statuses.map((status) => (
                <div key={status.name} className="flex items-center justify-between gap-4 text-sm">
                  <span className="flex items-center gap-2 text-slate-600">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: statusColors[status.name] }}
                    />
                    {status.name}
                  </span>
                  <span className="font-semibold text-slate-900">{status.count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Best-selling books</h2>
          <p className="mt-1 text-sm text-slate-500">Ranked by copies in paid orders</p>
        </div>
        {analytics.topBooks.length ? (
          <div className="mt-6 space-y-4">
            {analytics.topBooks.map((book, index) => (
              <div key={`${book.title}-${index}`} className="grid grid-cols-[minmax(0,1fr)_2fr_auto] items-center gap-3">
                <span className="truncate text-sm font-medium text-slate-700">{book.title}</span>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                    style={{ width: `${(book.quantity / maximumBookSales) * 100}%` }}
                  />
                </div>
                <span className="min-w-16 text-right text-sm font-semibold text-slate-900">
                  {book.quantity} {book.quantity === 1 ? 'copy' : 'copies'}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
            Paid book sales will appear here when an order is marked paid.
          </p>
        )}
      </section>
    </div>
  );
}

function OrderCard({ order, draft, onDraftChange, onSave, saving }) {
  const status = draft?.status ?? order.status;
  const paymentStatus = draft?.paymentStatus ?? order.paymentStatus;
  const changed = status !== order.status || paymentStatus !== order.paymentStatus;

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Order #{order.orderId}
          </p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            ৳{Number(order.totalAmount).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">{formatOrderDate(order.orderDate)}</p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="grid gap-1 text-xs font-semibold text-slate-600">
            Order status
            <select
              value={status}
              onChange={(event) => onDraftChange(order.orderId, 'status', event.target.value)}
              disabled={order.status === 'Cancelled'}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800"
            >
              {orderStatuses.map((value) => (
                <option
                  key={value}
                  disabled={order.status === 'Delivered' && value === 'Cancelled'}
                >
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-xs font-semibold text-slate-600">
            Payment
            <select
              value={paymentStatus}
              onChange={(event) => onDraftChange(order.orderId, 'paymentStatus', event.target.value)}
              className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-800"
            >
              {paymentStatuses.map((value) => <option key={value}>{value}</option>)}
            </select>
          </label>
          <Button
            type="button"
            onClick={() => onSave(order.orderId, { status, paymentStatus })}
            disabled={!changed || saving}
            className="h-10 bg-amber-500 text-white hover:bg-amber-600"
          >
            <FiCheck aria-hidden="true" />
            {saving ? 'Saving…' : 'Save status'}
          </Button>
        </div>
      </div>

      <div className="mt-4 grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="space-y-2 text-sm">
          <h3 className="font-semibold text-slate-900">Customer and delivery</h3>
          <p className="text-slate-700">{order.deliveryName || `${order.firstName} ${order.lastName}`}</p>
          <p className="text-slate-600">{order.customerEmail}</p>
          {order.phone && <p className="text-slate-600">{order.phone}</p>}
          <p className="leading-6 text-slate-600">
            {[order.deliveryAddress, order.deliveryCity, order.deliveryPostalCode].filter(Boolean).join(', ')
              || 'No delivery address recorded'}
          </p>
          <p className="pt-1 text-xs text-slate-500">
            {order.paymentMethod || 'Payment method unavailable'} · {order.paymentStatus}
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-slate-900">Items ({order.items.length})</h3>
          {order.items.map((item, index) => (
            <div key={`${item.bookId}-${index}`} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
              {item.image ? (
                <img src={item.image} alt="" className="h-14 w-10 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="flex h-14 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 font-semibold text-amber-800">
                  {item.title.slice(0, 1)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-slate-800">{item.title}</span>
                <span className="mt-1 block text-xs text-slate-500">
                  {item.quantity} × ৳{Number(item.unitPrice).toFixed(2)}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

function BookForm({ book, authors, categories, onSave, onCancel, saving }) {
  const [form, setForm] = useState(() => ({
    title: book?.title || '',
    authorId: String(book?.authorId || authors[0]?.id || ''),
    categoryId: String(book?.categoryId || categories[0]?.id || ''),
    description: book?.description || '',
    price: book ? String(book.price) : '',
    quantity: book ? String(book.quantity) : '0',
    image: book?.image || '',
    galleryImagesText: book
      ? book.galleryImages.filter((image) => image !== book.image).join('\n')
      : '',
  }));
  const update = (key) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [key]: value }));
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({
      title: form.title,
      authorId: Number(form.authorId),
      categoryId: Number(form.categoryId),
      description: form.description,
      price: Number(form.price),
      quantity: Number(form.quantity),
      image: form.image,
      galleryImages: form.galleryImagesText.split(/\r?\n/).map((image) => image.trim()).filter(Boolean),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-amber-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
          {book ? 'Update catalog' : 'New catalog item'}
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">{book ? `Edit ${book.title}` : 'Add a book'}</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Title
          <input required maxLength={255} value={form.title} onChange={update('title')} className="h-11 rounded-xl border border-slate-200 px-3" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Author
          <select required value={form.authorId} onChange={update('authorId')} className="h-11 rounded-xl border border-slate-200 bg-white px-3">
            <option value="" disabled>Select an author</option>
            {authors.map((author) => <option key={author.id} value={author.id}>{author.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Category
          <select
            required
            value={form.categoryId}
            onChange={update('categoryId')}
            disabled={categories.length === 0}
            className="h-11 rounded-xl border border-slate-200 bg-white px-3"
          >
            <option value="" disabled>
              {categories.length ? 'Select a category' : 'No existing categories'}
            </option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Price (৳)
          <input required type="number" min="0.01" step="0.01" value={form.price} onChange={update('price')} className="h-11 rounded-xl border border-slate-200 px-3" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Stock quantity
          <input required type="number" min="0" step="1" value={form.quantity} onChange={update('quantity')} className="h-11 rounded-xl border border-slate-200 px-3" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
          Cover image URL
          <input type="url" maxLength={500} value={form.image} onChange={update('image')} className="h-11 rounded-xl border border-slate-200 px-3" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
          Description
          <textarea rows={4} value={form.description} onChange={update('description')} className="rounded-xl border border-slate-200 p-3" />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
          Gallery image URLs (one per line)
          <textarea rows={3} value={form.galleryImagesText} onChange={update('galleryImagesText')} className="rounded-xl border border-slate-200 p-3" />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button
          type="submit"
          className="bg-amber-500 text-white hover:bg-amber-600"
          disabled={saving || authors.length === 0 || categories.length === 0}
        >
          {saving ? 'Saving…' : book ? 'Save changes' : 'Add book'}
        </Button>
      </div>
    </form>
  );
}

function BookRow({ book, onEdit, onDelete, deleting }) {
  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      {book.image ? (
        <img src={book.image} alt="" className="h-24 w-16 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="flex h-24 w-16 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-2xl font-bold text-amber-800">
          {book.title.slice(0, 1)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900">{book.title}</h3>
        <p className="mt-1 text-sm text-slate-500">{book.author} · {book.category}</p>
        <p className="mt-2 text-sm font-medium text-slate-800">
          ৳{book.price.toFixed(2)} · {book.quantity} in stock · {book.loveCount} loves
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button type="button" variant="outline" onClick={() => onEdit(book)}>
          <FiEdit2 aria-hidden="true" /> Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onDelete(book)}
          disabled={deleting}
          className="border-rose-200 text-rose-700 hover:bg-rose-50"
        >
          <FiTrash2 aria-hidden="true" /> {deleting ? 'Removing…' : 'Delete'}
        </Button>
      </div>
    </article>
  );
}

function InventoryRow({ book, onSave, saving }) {
  const [quantity, setQuantity] = useState(String(book.quantity));
  const parsedQuantity = Number(quantity);
  const validQuantity = Number.isSafeInteger(parsedQuantity)
    && parsedQuantity >= 0
    && parsedQuantity <= 2147483647;
  const changed = quantity !== String(book.quantity);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (validQuantity) onSave(book.id, parsedQuantity);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
    >
      {book.image ? (
        <img src={book.image} alt="" className="h-20 w-14 shrink-0 rounded-xl object-cover" />
      ) : (
        <span className="flex h-20 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-xl font-bold text-amber-800">
          {book.title.slice(0, 1)}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900">{book.title}</h3>
        <p className="mt-1 text-sm text-slate-500">{book.author} · {book.category || 'Uncategorized'}</p>
        <p className={`mt-2 text-xs font-semibold ${book.quantity > 0 ? 'text-emerald-700' : 'text-slate-500'}`}>
          {book.quantity > 0 ? 'In stock' : 'Out of stock'}
        </p>
      </div>
      <label className="grid gap-1 text-xs font-semibold text-slate-600">
        Quantity
        <input
          aria-label={`Stock quantity for ${book.title}`}
          required
          type="number"
          min="0"
          max="2147483647"
          step="1"
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          className="h-10 w-32 rounded-xl border border-slate-200 px-3 text-sm text-slate-900"
        />
      </label>
      <Button
        type="submit"
        disabled={saving || !validQuantity || !changed}
        className="h-10 bg-amber-500 text-white hover:bg-amber-600"
      >
        <FiCheck aria-hidden="true" />
        {saving ? 'Saving…' : 'Update stock'}
      </Button>
    </form>
  );
}

function AuthorForm({ author, onSave, onCancel, saving }) {
  const [form, setForm] = useState(() => ({
    authorName: author?.name || '',
    biography: author?.biography || '',
    imageUrl: author?.imageUrl || '',
  }));
  const update = (key) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [key]: value }));
  };
  const handleSubmit = (event) => {
    event.preventDefault();
    onSave(form);
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-amber-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
          {author ? 'Update author' : 'New author'}
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">{author ? `Edit ${author.name}` : 'Add an author'}</h2>
      </div>
      <div className="grid gap-4">
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Author name
          <input
            required
            maxLength={150}
            value={form.authorName}
            onChange={update('authorName')}
            className="h-11 rounded-xl border border-slate-200 px-3"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Biography
          <textarea
            rows={5}
            value={form.biography}
            onChange={update('biography')}
            className="rounded-xl border border-slate-200 p-3"
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-slate-700">
          Author image URL
          <input
            type="url"
            maxLength={500}
            value={form.imageUrl}
            onChange={update('imageUrl')}
            className="h-11 rounded-xl border border-slate-200 px-3"
          />
        </label>
      </div>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" className="bg-amber-500 text-white hover:bg-amber-600" disabled={saving}>
          {saving ? 'Saving…' : author ? 'Save changes' : 'Add author'}
        </Button>
      </div>
    </form>
  );
}

function AuthorRow({ author, onEdit, onDelete, deleting }) {
  const initials = author.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      {author.imageUrl ? (
        <img src={author.imageUrl} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
      ) : (
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-xl font-bold text-amber-800">
          {initials || <FiUser aria-hidden="true" />}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900">{author.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-6 text-slate-500">
          {author.biography || 'Biography coming soon.'}
        </p>
        <p className="mt-2 text-xs font-medium text-amber-800">
          {author.bookCount} {author.bookCount === 1 ? 'book' : 'books'}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button type="button" variant="outline" onClick={() => onEdit(author)}>
          <FiEdit2 aria-hidden="true" /> Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onDelete(author)}
          disabled={deleting}
          className="border-rose-200 text-rose-700 hover:bg-rose-50"
        >
          <FiTrash2 aria-hidden="true" /> {deleting ? 'Removing…' : 'Delete'}
        </Button>
      </div>
    </article>
  );
}

function CategoryForm({ category, onSave, onCancel, saving }) {
  const [name, setName] = useState(category?.name || '');

  const handleSubmit = (event) => {
    event.preventDefault();
    onSave({ name });
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-amber-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
          {category ? 'Update category' : 'New category'}
        </p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">
          {category ? `Edit ${category.name}` : 'Add a category'}
        </h2>
      </div>
      <label className="grid gap-1.5 text-sm font-medium text-slate-700">
        Category name
        <input
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="h-11 rounded-xl border border-slate-200 px-3"
        />
      </label>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={saving}>Cancel</Button>
        <Button type="submit" className="bg-amber-500 text-white hover:bg-amber-600" disabled={saving}>
          {saving ? 'Saving…' : category ? 'Save changes' : 'Add category'}
        </Button>
      </div>
    </form>
  );
}

function CategoryRow({ category, onEdit, onDelete, deleting }) {
  return (
    <article className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
        <FiTag className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900">{category.name}</h3>
        <p className="mt-1 text-sm text-slate-500">
          {category.bookCount} {category.bookCount === 1 ? 'book' : 'books'}
        </p>
        {category.bookCount > 0 && (
          <p className="mt-1 text-xs text-amber-800">Reassign these books before deleting this category.</p>
        )}
      </div>
      <div className="flex shrink-0 gap-2">
        <Button type="button" variant="outline" onClick={() => onEdit(category)}>
          <FiEdit2 aria-hidden="true" /> Edit
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => onDelete(category)}
          disabled={deleting || category.bookCount > 0}
          className="border-rose-200 text-rose-700 hover:bg-rose-50"
        >
          <FiTrash2 aria-hidden="true" /> {deleting ? 'Removing…' : 'Delete'}
        </Button>
      </div>
    </article>
  );
}

function CustomerCard({ customer }) {
  const date = customer.createdAt ? new Date(customer.createdAt) : null;
  const joined = !date || Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleDateString();

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-lg font-semibold text-slate-900">{customer.name || 'Unnamed customer'}</h2>
          <a href={`mailto:${customer.email}`} className="mt-1 block truncate text-sm text-amber-800 hover:underline">
            {customer.email}
          </a>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 ring-1 ring-amber-100">
          {customer.orderCount} {customer.orderCount === 1 ? 'order' : 'orders'}
        </span>
      </div>
      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
        {customer.phone && <p>Phone: {customer.phone}</p>}
        {customer.address && <p className="leading-6">Address: {customer.address}</p>}
        <p className="text-xs text-slate-500">Customer record since {joined}</p>
      </div>
    </article>
  );
}

export default function AdminDashboard() {
  const { user } = useContext(AuthContext) ?? {};
  const { upsertBook, removeBook, upsertCategory, removeCategory } = useBooks();
  const [access, setAccess] = useState('checking');
  const [activeSection, setActiveSection] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orderDrafts, setOrderDrafts] = useState({});
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [inventorySearch, setInventorySearch] = useState('');
  const [categorySearch, setCategorySearch] = useState('');
  const [authorSearch, setAuthorSearch] = useState('');
  const [editingBook, setEditingBook] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingAuthor, setEditingAuthor] = useState(null);
  const [creatingBook, setCreatingBook] = useState(false);
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [creatingAuthor, setCreatingAuthor] = useState(false);
  const [savingBook, setSavingBook] = useState(false);
  const [savingCategory, setSavingCategory] = useState(false);
  const [savingAuthor, setSavingAuthor] = useState(false);
  const [savingOrderId, setSavingOrderId] = useState(null);
  const [savingInventoryBookId, setSavingInventoryBookId] = useState(null);
  const [deletingBookId, setDeletingBookId] = useState(null);
  const [deletingCategoryId, setDeletingCategoryId] = useState(null);
  const [deletingAuthorId, setDeletingAuthorId] = useState(null);

  useEffect(() => {
    if (!user) return undefined;
    let active = true;

    async function loadAdminData() {
      setLoading(true);
      setError('');
      try {
        const idToken = await user.getIdToken(true);
        const isAdmin = await checkAdminAccess(idToken);
        if (!active) return;
        if (!isAdmin) {
          setAccess('denied');
          return;
        }
        setAccess('allowed');
        const [loadedOrders, loadedBooks, loadedCategories, loadedAuthors, loadedCustomers] = await Promise.all([
          fetchAdminOrders(idToken),
          fetchAdminBooks(idToken),
          fetchAdminCategories(idToken),
          fetchAuthors(),
          fetchAdminCustomers(idToken),
        ]);
        if (active) {
          setOrders(loadedOrders);
          setBooks(loadedBooks);
          setCategories(loadedCategories);
          setAuthors(loadedAuthors);
          setCustomers(loadedCustomers);
        }
      } catch (requestError) {
        if (active) {
          setAccess('error');
          setError(requestError.message || 'Could not load admin dashboard.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadAdminData();
    return () => {
      active = false;
    };
  }, [user]);

  const filteredOrders = useMemo(() => {
    const term = orderSearch.trim().toLowerCase();
    if (!term) return orders;
    return orders.filter((order) => [
      String(order.orderId),
      order.customerEmail,
      order.deliveryName,
      order.status,
      order.paymentStatus,
    ].some((value) => String(value || '').toLowerCase().includes(term)));
  }, [orders, orderSearch]);

  const filteredBooks = useMemo(() => {
    const term = bookSearch.trim().toLowerCase();
    if (!term) return books;
    return books.filter((book) => (
      [book.title, book.author, book.category]
        .some((value) => String(value || '').toLowerCase().includes(term))
    ));
  }, [books, bookSearch]);
  const filteredInventory = useMemo(() => {
    const term = inventorySearch.trim().toLowerCase();
    if (!term) return books;
    return books.filter((book) => (
      [book.title, book.author, book.category]
        .some((value) => String(value || '').toLowerCase().includes(term))
    ));
  }, [books, inventorySearch]);
  const filteredCustomers = useMemo(() => {
    const term = customerSearch.trim().toLowerCase();
    if (!term) return customers;
    return customers.filter((customer) => (
      [customer.name, customer.email, customer.phone, customer.address]
        .some((value) => String(value || '').toLowerCase().includes(term))
    ));
  }, [customers, customerSearch]);
  const filteredAuthors = useMemo(() => {
    const term = authorSearch.trim().toLowerCase();
    if (!term) return authors;
    return authors.filter((author) => (
      [author.name, author.biography].some((value) => String(value || '').toLowerCase().includes(term))
    ));
  }, [authors, authorSearch]);
  const filteredCategories = useMemo(() => {
    const term = categorySearch.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter((category) => category.name.toLowerCase().includes(term));
  }, [categories, categorySearch]);

  if (!user) return <Navigate to="/login" state={{ from: '/admin' }} replace />;

  const initials = (user.displayName?.[0] || user.email?.[0] || 'A').toUpperCase();
  const activeSectionInfo = dashboardSections.find((section) => section.id === activeSection);
  const updateCategoryBookCounts = (changes) => {
    const deltas = new Map();
    changes.forEach(({ fromCategoryId, toCategoryId }) => {
      if (fromCategoryId && fromCategoryId !== toCategoryId) {
        deltas.set(fromCategoryId, (deltas.get(fromCategoryId) || 0) - 1);
      }
      if (toCategoryId && fromCategoryId !== toCategoryId) {
        deltas.set(toCategoryId, (deltas.get(toCategoryId) || 0) + 1);
      }
    });
    setCategories((current) => current.map((category) => ({
      ...category,
      bookCount: Math.max(0, category.bookCount + (deltas.get(category.id) || 0)),
    })));
  };

  const handleOrderSave = async (orderId, updates) => {
    setError('');
    setNotice('');
    setSavingOrderId(orderId);
    try {
      const idToken = await user.getIdToken(true);
      await updateAdminOrder(idToken, orderId, updates);
      setOrders((current) => current.map((order) => (
        order.orderId === orderId ? { ...order, ...updates } : order
      )));
      setOrderDrafts((current) => {
        const next = { ...current };
        delete next[orderId];
        return next;
      });
      setNotice(`Order #${orderId} was updated.`);
    } catch (requestError) {
      setError(requestError.message || 'Could not update this order.');
    } finally {
      setSavingOrderId(null);
    }
  };

  const handleOrderDraftChange = (orderId, field, value) => {
    setOrderDrafts((current) => ({
      ...current,
      [orderId]: {
        ...(current[orderId] || {}),
        [field]: value,
      },
    }));
  };

  const handleBookSave = async (form) => {
    setError('');
    setNotice('');
    setSavingBook(true);
    try {
      const idToken = await user.getIdToken(true);
      const categoryId = Number(form.categoryId);
      const category = categories.find((item) => item.id === categoryId);
      if (!category) throw new Error('Choose an existing category before saving this book.');
      let savedBook;
      if (editingBook) {
        const result = await editAdminBook(idToken, editingBook.id, form);
        savedBook = { ...form, id: result.bookId };
      } else {
        const result = await createAdminBook(idToken, form);
        savedBook = { ...form, id: result.bookId };
      }
      const author = authors.find((item) => item.id === Number(savedBook.authorId));
      const galleryImages = [...new Set([
        typeof savedBook.image === 'string' ? savedBook.image.trim() : '',
        ...savedBook.galleryImages,
      ].filter(Boolean))];
      const normalizedBook = {
        id: Number(savedBook.id),
        authorId: Number(savedBook.authorId),
        categoryId,
        title: savedBook.title.trim(),
        author: author?.name || '',
        description: savedBook.description.trim(),
        category: category.name,
        price: Number(savedBook.price),
        isStock: Number(savedBook.quantity) > 0,
        quantity: Number(savedBook.quantity),
        image: galleryImages[0] || '',
        galleryImages,
        loveCount: editingBook?.loveCount || 0,
      };
      updateCategoryBookCounts([{
        fromCategoryId: editingBook?.categoryId || null,
        toCategoryId: categoryId,
      }]);
      upsertBook(normalizedBook);
      setBooks((current) => [
        normalizedBook,
        ...current.filter((book) => book.id !== normalizedBook.id),
      ].sort((first, second) => second.id - first.id));
      setNotice(editingBook ? 'Book details were updated.' : 'Book was added to the catalog.');
      setEditingBook(null);
      setCreatingBook(false);
    } catch (requestError) {
      setError(requestError.message || 'Could not save this book.');
    } finally {
      setSavingBook(false);
    }
  };

  const handleBookDelete = async (book) => {
    const confirmation = await Swal.fire({
      title: `Delete "${book.title}"?`,
      text: 'Books already referenced by orders or reviews cannot be deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete book',
      cancelButtonText: 'Keep book',
      confirmButtonColor: '#be123c',
    });
    if (!confirmation.isConfirmed) return;

    setError('');
    setNotice('');
    setDeletingBookId(book.id);
    try {
      const idToken = await user.getIdToken(true);
      await deleteAdminBook(idToken, book.id);
      removeBook(book.id);
      setBooks((current) => current.filter((item) => item.id !== book.id));
      updateCategoryBookCounts([{ fromCategoryId: book.categoryId, toCategoryId: null }]);
      setNotice(`"${book.title}" was deleted.`);
    } catch (requestError) {
      setError(requestError.message || 'Could not delete this book.');
    } finally {
      setDeletingBookId(null);
    }
  };

  const handleInventorySave = async (bookId, quantity) => {
    const book = books.find((item) => item.id === bookId);
    if (!book) {
      setError('This book is no longer in the inventory list. Reload the dashboard and try again.');
      return;
    }

    setError('');
    setNotice('');
    setSavingInventoryBookId(bookId);
    try {
      const idToken = await user.getIdToken(true);
      const result = await updateAdminInventory(idToken, bookId, quantity);
      const updatedBook = {
        ...book,
        quantity: result.quantity,
        isStock: result.quantity > 0,
      };
      setBooks((current) => current.map((item) => (
        item.id === bookId ? updatedBook : item
      )));
      upsertBook(updatedBook);
      setNotice(`Stock quantity for "${book.title}" was updated.`);
    } catch (requestError) {
      setError(requestError.message || 'Could not update this stock quantity.');
    } finally {
      setSavingInventoryBookId(null);
    }
  };

  const handleCategorySave = async (form) => {
    setError('');
    setNotice('');
    setSavingCategory(true);
    try {
      const idToken = await user.getIdToken(true);
      const result = editingCategory
        ? await editAdminCategory(idToken, editingCategory.id, form)
        : await createAdminCategory(idToken, form);
      const updatedCategory = {
        id: result.categoryId,
        name: form.name.trim(),
        bookCount: editingCategory?.bookCount || 0,
      };
      setCategories((current) => [
        ...current.filter((category) => category.id !== updatedCategory.id),
        updatedCategory,
      ].sort((first, second) => first.name.localeCompare(second.name)));
      upsertCategory({
        id: updatedCategory.id,
        name: updatedCategory.name,
        slug: updatedCategory.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        count: updatedCategory.bookCount,
        description: `Browse books in ${updatedCategory.name}.`,
      });

      if (editingCategory) {
        const updatedBooks = books.map((book) => (
          book.categoryId === updatedCategory.id
            ? { ...book, category: updatedCategory.name }
            : book
        ));
        setBooks(updatedBooks);
        updatedBooks
          .filter((book) => book.categoryId === updatedCategory.id)
          .forEach(upsertBook);
      }

      setNotice(editingCategory ? 'Category details were updated.' : 'Category was added.');
      setEditingCategory(null);
      setCreatingCategory(false);
    } catch (requestError) {
      setError(requestError.message || 'Could not save this category.');
    } finally {
      setSavingCategory(false);
    }
  };

  const handleCategoryDelete = async (category) => {
    if (category.bookCount > 0) {
      setError('Reassign all books in this category before deleting it.');
      return;
    }

    const confirmation = await Swal.fire({
      title: `Delete "${category.name}"?`,
      text: 'This category has no books assigned to it.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete category',
      cancelButtonText: 'Keep category',
      confirmButtonColor: '#be123c',
    });
    if (!confirmation.isConfirmed) return;

    setError('');
    setNotice('');
    setDeletingCategoryId(category.id);
    try {
      const idToken = await user.getIdToken(true);
      await deleteAdminCategory(idToken, category.id);
      setCategories((current) => current.filter((item) => item.id !== category.id));
      removeCategory(category.id);
      setNotice(`"${category.name}" was deleted.`);
      if (editingCategory?.id === category.id) setEditingCategory(null);
      setCreatingCategory(false);
    } catch (requestError) {
      setError(requestError.message || 'Could not delete this category.');
    } finally {
      setDeletingCategoryId(null);
    }
  };

  const handleAuthorSave = async (form) => {
    setError('');
    setNotice('');
    setSavingAuthor(true);
    try {
      const idToken = await user.getIdToken(true);
      let authorId;
      if (editingAuthor) {
        const result = await editAdminAuthor(idToken, editingAuthor.id, form);
        authorId = result.authorId;
      } else {
        const result = await createAdminAuthor(idToken, form);
        authorId = result.authorId;
      }

      const updatedAuthor = {
        id: Number(authorId),
        name: form.authorName.trim(),
        biography: form.biography.trim(),
        imageUrl: form.imageUrl.trim(),
        bookCount: editingAuthor?.bookCount || 0,
      };
      setAuthors((current) => [
        updatedAuthor,
        ...current.filter((author) => author.id !== updatedAuthor.id),
      ].sort((first, second) => first.name.localeCompare(second.name)));

      if (editingAuthor) {
        const updatedBooks = books.map((book) => (
          book.authorId === updatedAuthor.id ? { ...book, author: updatedAuthor.name } : book
        ));
        setBooks(updatedBooks);
        updatedBooks
          .filter((book) => book.authorId === updatedAuthor.id)
          .forEach(upsertBook);
      }

      setNotice(editingAuthor ? 'Author details were updated.' : 'Author was added.');
      setEditingAuthor(null);
      setCreatingAuthor(false);
    } catch (requestError) {
      setError(requestError.message || 'Could not save this author.');
    } finally {
      setSavingAuthor(false);
    }
  };

  const handleAuthorDelete = async (author) => {
    const confirmation = await Swal.fire({
      title: `Delete "${author.name}" and their books?`,
      text: `This permanently deletes ${author.bookCount} books, their reviews, and matching order-item records. Order totals and payment records will remain.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete author and books',
      cancelButtonText: 'Keep author',
      confirmButtonColor: '#be123c',
    });
    if (!confirmation.isConfirmed) return;

    setError('');
    setNotice('');
    setDeletingAuthorId(author.id);
    try {
      const idToken = await user.getIdToken(true);
      const result = await deleteAdminAuthor(idToken, author.id);
      const deletedBookIds = new Set(result.deletedBookIds);
      const deletedBooks = books.filter((book) => deletedBookIds.has(book.id));
      updateCategoryBookCounts(deletedBooks.map((book) => ({
        fromCategoryId: book.categoryId,
        toCategoryId: null,
      })));
      deletedBookIds.forEach(removeBook);
      setBooks((current) => current.filter((book) => !deletedBookIds.has(book.id)));
      setOrders((current) => current.map((order) => ({
        ...order,
        items: order.items.filter((item) => !deletedBookIds.has(item.bookId)),
      })));
      setAuthors((current) => current.filter((item) => item.id !== author.id));
      setNotice(
        `Deleted "${author.name}", ${result.deletedBookIds.length} books, and ${result.deletedOrderItemCount} order-item records.`,
      );
      if (editingAuthor?.id === author.id) setEditingAuthor(null);
      setCreatingAuthor(false);
    } catch (requestError) {
      setError(requestError.message || 'Could not delete this author.');
    } finally {
      setDeletingAuthorId(null);
    }
  };

  if (access === 'checking' || loading) {
    return <main className="min-h-[60vh] px-4 py-16 text-center text-slate-600">Loading admin dashboard…</main>;
  }
  if (access === 'denied') {
    return (
      <main className="mx-auto min-h-[60vh] max-w-2xl px-4 py-16">
        <div className="rounded-3xl border border-amber-200 bg-white p-8 text-center shadow-sm">
          <FiShield className="mx-auto h-10 w-10 text-amber-600" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Admin access required</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            This verified account is not authorized to manage the store.
          </p>
          <Link to="/dashboard">
            <Button className="mt-5 bg-amber-500 text-white hover:bg-amber-600">Go to customer dashboard</Button>
          </Link>
        </div>
      </main>
    );
  }
  if (access === 'error') {
    return (
      <main className="mx-auto min-h-[60vh] max-w-2xl px-4 py-16">
        <p className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800" role="alert">
          {error}
        </p>
      </main>
    );
  }

  const pendingOrders = orders.filter((order) => order.status === 'Pending').length;
  const headerTitle = activeSection === 'overview'
    ? `Welcome, ${user.displayName?.split(' ')[0] || 'admin'}`
    : activeSectionInfo?.label;

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-slate-50/70 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-24">
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-br from-amber-50 to-orange-50 p-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-amber-500 to-orange-400 text-lg font-bold text-white shadow-sm">
              {user.photoURL ? <img src={user.photoURL} alt="" className="h-full w-full object-cover" /> : initials}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-900">{user.displayName || 'Store Admin'}</p>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <p className="mb-2 mt-6 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Store management
          </p>
          <nav aria-label="Admin dashboard" className="grid grid-cols-2 gap-2 lg:grid-cols-1">
            {dashboardSections.map(({ id, label, icon: Icon }) => {
              const count = id === 'orders'
                ? orders.length
                : id === 'books'
                  ? books.length
                  : id === 'inventory'
                    ? books.length
                  : id === 'categories'
                    ? categories.length
                  : id === 'authors'
                    ? authors.length
                  : id === 'customers'
                    ? customers.length
                    : null;
              const selected = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  aria-current={selected ? 'page' : undefined}
                  className={`flex min-w-0 items-center gap-3 rounded-2xl px-3 py-3 text-left text-sm font-medium transition ${
                    selected ? 'bg-amber-100 text-amber-950 shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${selected ? 'text-amber-700' : 'text-slate-400'}`} aria-hidden="true" />
                  <span className="flex-1 truncate">{label}</span>
                  {count !== null && (
                    <span className={`rounded-full px-2 py-0.5 text-xs ${selected ? 'bg-white/80 text-amber-900' : 'bg-slate-100 text-slate-500'}`}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-slate-100 pt-4">
            <Link to="/dashboard" className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">
              <FiGrid className="h-4 w-4" aria-hidden="true" />
              Customer dashboard
            </Link>
          </div>
        </aside>

        <section className="min-w-0">
          <header className="mb-6 flex flex-col justify-between gap-4 rounded-3xl border border-amber-100 bg-gradient-to-r from-amber-50 via-white to-white p-6 shadow-sm sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">Store administration</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{headerTitle}</h1>
              <p className="mt-2 text-sm text-slate-600">
                {activeSection === 'overview'
                  ? 'Manage store operations and review key business activity.'
                  : activeSection === 'analytics'
                    ? 'Review paid sales, order trends, and your best-selling books.'
                  : activeSection === 'orders'
                    ? 'Review customer orders and update their status.'
                    : activeSection === 'books'
                      ? 'Add, update, and maintain the book catalog.'
                      : activeSection === 'inventory'
                        ? 'View and update stock quantities for books in your catalog.'
                      : activeSection === 'categories'
                        ? 'Add, rename, and remove book categories.'
                        : activeSection === 'authors'
                          ? 'Add, update, and remove author profiles and their books.'
                          : 'View customer contact details and order activity.'}
              </p>
            </div>
            <Link to="/books">
              <Button variant="outline" className="border-amber-200 bg-white text-amber-900 hover:bg-amber-50">
                <FiBookOpen aria-hidden="true" /> View storefront
              </Button>
            </Link>
          </header>

          {(error || notice) && (
            <p className={`mb-5 rounded-2xl border p-4 text-sm ${
              error ? 'border-red-200 bg-red-50 text-red-800' : 'border-emerald-200 bg-emerald-50 text-emerald-800'
            }`} role={error ? 'alert' : 'status'}>
              {error || notice}
            </p>
          )}

          {activeSection === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
                {[
                  { label: 'Total orders', value: orders.length, icon: FiPackage, tint: 'bg-blue-50 text-blue-700' },
                  { label: 'Pending orders', value: pendingOrders, icon: FiAlertCircle, tint: 'bg-amber-50 text-amber-800' },
                  { label: 'Books in catalog', value: books.length, icon: FiBookOpen, tint: 'bg-emerald-50 text-emerald-700' },
                  { label: 'Categories', value: categories.length, icon: FiTag, tint: 'bg-orange-50 text-orange-700' },
                  { label: 'Authors', value: authors.length, icon: FiUser, tint: 'bg-sky-50 text-sky-700' },
                  { label: 'Customers', value: customers.length, icon: FiUsers, tint: 'bg-violet-50 text-violet-700' },
                ].map(({ label, value, icon: Icon, tint }) => (
                  <div key={label} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="mt-4 text-sm text-slate-500">{label}</p>
                    <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
                  </div>
                ))}
              </div>
              <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Latest orders</h2>
                    <p className="mt-1 text-sm text-slate-500">Most recent customer activity</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" variant="outline" onClick={() => setActiveSection('analytics')}>
                      View analytics
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setActiveSection('orders')}>
                      Manage orders
                    </Button>
                  </div>
                </div>
                {orders.length === 0 ? (
                  <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">No orders have been placed yet.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {orders.slice(0, 5).map((order) => (
                      <div key={order.orderId} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                        <div>
                          <p className="font-semibold text-slate-900">Order #{order.orderId}</p>
                          <p className="mt-0.5 text-sm text-slate-500">{order.customerEmail}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-slate-900">৳{Number(order.totalAmount).toFixed(2)}</span>
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">{order.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === 'analytics' && <SalesAnalytics orders={orders} />}

          {activeSection === 'orders' && (
            <div className="space-y-4">
              <label className="relative block">
                <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  value={orderSearch}
                  onChange={(event) => setOrderSearch(event.target.value)}
                  placeholder="Search order number, customer, or status"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm"
                />
              </label>
              {filteredOrders.length === 0 ? (
                <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                  {orders.length ? 'No orders match your search.' : 'No orders have been placed yet.'}
                </p>
              ) : filteredOrders.map((order) => (
                <OrderCard
                  key={order.orderId}
                  order={order}
                  draft={orderDrafts[order.orderId]}
                  onDraftChange={handleOrderDraftChange}
                  onSave={handleOrderSave}
                  saving={savingOrderId === order.orderId}
                />
              ))}
            </div>
          )}

          {activeSection === 'customers' && (
            <div className="space-y-4">
              <label className="relative block">
                <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  value={customerSearch}
                  onChange={(event) => setCustomerSearch(event.target.value)}
                  placeholder="Search customer name, email, phone, or address"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm"
                />
              </label>
              {filteredCustomers.length === 0 ? (
                <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                  {customers.length ? 'No customers match your search.' : 'No customer records are available yet.'}
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {filteredCustomers.map((customer) => (
                    <CustomerCard key={customer.customerId} customer={customer} />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'inventory' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Book stock</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Update quantities directly; changes are synchronized with checkout inventory.
                </p>
              </div>
              <label className="relative block">
                <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  value={inventorySearch}
                  onChange={(event) => setInventorySearch(event.target.value)}
                  placeholder="Search inventory by book, author, or category"
                  className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm"
                />
              </label>
              {filteredInventory.length === 0 ? (
                <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                  {books.length ? 'No inventory items match your search.' : 'No books are in the inventory yet.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredInventory.map((book) => (
                    <InventoryRow
                      key={`${book.id}-${book.quantity}`}
                      book={book}
                      onSave={handleInventorySave}
                      saving={savingInventoryBookId === book.id}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'categories' && (
            <div className="space-y-4">
              {(creatingCategory || editingCategory) ? (
                <CategoryForm
                  key={editingCategory?.id || 'new-category'}
                  category={editingCategory}
                  onSave={handleCategorySave}
                  onCancel={() => {
                    setEditingCategory(null);
                    setCreatingCategory(false);
                  }}
                  saving={savingCategory}
                />
              ) : (
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <label className="relative block min-w-0 flex-1">
                    <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      value={categorySearch}
                      onChange={(event) => setCategorySearch(event.target.value)}
                      placeholder="Search categories"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm"
                    />
                  </label>
                  <Button
                    type="button"
                    onClick={() => {
                      setError('');
                      setEditingCategory(null);
                      setCreatingCategory(true);
                    }}
                    className="h-12 bg-amber-500 text-white hover:bg-amber-600"
                  >
                    <FiPlus aria-hidden="true" /> Add category
                  </Button>
                </div>
              )}
              {filteredCategories.length === 0 ? (
                <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                  {categories.length ? 'No categories match your search.' : 'No categories are in the catalog.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredCategories.map((category) => (
                    <CategoryRow
                      key={category.id}
                      category={category}
                      onEdit={(selectedCategory) => {
                        setError('');
                        setCreatingCategory(false);
                        setEditingCategory(selectedCategory);
                      }}
                      onDelete={handleCategoryDelete}
                      deleting={deletingCategoryId === category.id}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'authors' && (
            <div className="space-y-4">
              {(creatingAuthor || editingAuthor) ? (
                <AuthorForm
                  key={editingAuthor?.id || 'new-author'}
                  author={editingAuthor}
                  onSave={handleAuthorSave}
                  onCancel={() => {
                    setEditingAuthor(null);
                    setCreatingAuthor(false);
                  }}
                  saving={savingAuthor}
                />
              ) : (
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <label className="relative block min-w-0 flex-1">
                    <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      value={authorSearch}
                      onChange={(event) => setAuthorSearch(event.target.value)}
                      placeholder="Search authors or biographies"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm"
                    />
                  </label>
                  <Button
                    type="button"
                    onClick={() => {
                      setError('');
                      setEditingAuthor(null);
                      setCreatingAuthor(true);
                    }}
                    className="h-12 bg-amber-500 text-white hover:bg-amber-600"
                  >
                    <FiPlus aria-hidden="true" /> Add author
                  </Button>
                </div>
              )}
              {filteredAuthors.length === 0 ? (
                <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                  {authors.length ? 'No authors match your search.' : 'No authors are in the catalog.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredAuthors.map((author) => (
                    <AuthorRow
                      key={author.id}
                      author={author}
                      onEdit={(selectedAuthor) => {
                        setError('');
                        setCreatingAuthor(false);
                        setEditingAuthor(selectedAuthor);
                      }}
                      onDelete={handleAuthorDelete}
                      deleting={deletingAuthorId === author.id}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeSection === 'books' && (
            <div className="space-y-4">
              {(creatingBook || editingBook) ? (
                <BookForm
                  key={editingBook?.id || 'new-book'}
                  book={editingBook}
                  authors={authors}
                  categories={categories}
                  onSave={handleBookSave}
                  onCancel={() => {
                    setEditingBook(null);
                    setCreatingBook(false);
                  }}
                  saving={savingBook}
                />
              ) : (
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <label className="relative block min-w-0 flex-1">
                    <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    <input
                      value={bookSearch}
                      onChange={(event) => setBookSearch(event.target.value)}
                      placeholder="Search books, authors, or categories"
                      className="h-12 w-full rounded-2xl border border-slate-200 bg-white pl-11 pr-4 text-sm"
                    />
                  </label>
                  <Button
                    type="button"
                    onClick={() => {
                      setError('');
                      setEditingBook(null);
                      setCreatingBook(true);
                    }}
                    className="h-12 bg-amber-500 text-white hover:bg-amber-600"
                  >
                    <FiPlus aria-hidden="true" /> Add book
                  </Button>
                </div>
              )}
              {filteredBooks.length === 0 ? (
                <p className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-slate-600">
                  {books.length ? 'No books match your search.' : 'No books are in the catalog.'}
                </p>
              ) : (
                <div className="space-y-3">
                  {filteredBooks.map((book) => (
                    <BookRow
                      key={book.id}
                      book={book}
                      onEdit={(selectedBook) => {
                        setError('');
                        setCreatingBook(false);
                        setEditingBook(selectedBook);
                      }}
                      onDelete={handleBookDelete}
                      deleting={deletingBookId === book.id}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
