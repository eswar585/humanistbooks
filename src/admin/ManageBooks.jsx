import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import { formatINR } from '../utils/formatters';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';

export default function ManageBooks() {
  const { books, categories, togglePublishBook, deleteOrArchiveBook } = useStore();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState('All');
  const [bookToDelete, setBookToDelete] = useState(null);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((book) => {
      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q);
      const matchesCat =
        categoryFilter === 'All' || book.category === categoryFilter;
      const isAvail = book.available && book.stock > 0;
      const matchesAvail =
        availabilityFilter === 'All' ||
        (availabilityFilter === 'Available' && isAvail) ||
        (availabilityFilter === 'Unavailable' && !isAvail);
      return matchesSearch && matchesCat && matchesAvail;
    });
  }, [books, search, categoryFilter, availabilityFilter]);

  const handleTogglePublish = async (book) => {
    try {
      const updated = await togglePublishBook(book.id);
      if (updated) {
        showToast(
          updated.published
            ? `"${updated.title}" is now published in the storefront.`
            : `"${updated.title}" has been unpublished from the storefront.`,
          'info'
        );
      }
    } catch (err) {
      showToast(err.message || 'Could not update visibility.', 'error');
    }
  };

  const handleBookRemoval = async (mode) => {
    if (!bookToDelete) return;
    try {
      const res = await deleteOrArchiveBook(bookToDelete.id, mode);
      showToast(
        res.action === 'archived'
          ? `"${bookToDelete.title}" has been archived.`
          : `"${bookToDelete.title}" has been permanently deleted.`,
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Failed to remove book.', 'error');
    } finally {
      setBookToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-charcoal-600">
            Add, edit, publish, or archive books.
          </p>
        </div>
        <Link
          to="/admin/books/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 shadow-soft hover:bg-maroon-700"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Book</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft md:grid-cols-12">
        <div className="md:col-span-5">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search books by title or author..."
          />
        </div>
        <div className="md:col-span-4">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.name}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
          >
            <option value="All">All Availability</option>
            <option value="Available">Available</option>
            <option value="Unavailable">Out of Stock</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-ivory-300 bg-white shadow-soft lg:block">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-ivory-200 bg-ivory-50 text-xs uppercase tracking-wider text-charcoal-500">
              <tr>
                <th className="px-5 py-3.5">Book</th>
                <th className="px-4 py-3.5">Category</th>
                <th className="px-4 py-3.5">Price</th>
                <th className="px-4 py-3.5">Stock</th>
                <th className="px-4 py-3.5">Availability</th>
                <th className="px-4 py-3.5">Visibility</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-100">
              {filteredBooks.map((book) => {
                const isAvail = book.available && book.stock > 0;
                return (
                  <tr key={book.id} className="hover:bg-ivory-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={book.coverImage}
                          alt={book.title}
                          className="h-14 w-10 shrink-0 rounded bg-ivory-100 object-contain p-0.5"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-charcoal-900">
                            {book.title}
                          </p>
                          <p className="text-xs text-charcoal-500">
                            {book.author}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-charcoal-700">
                      {book.category}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-charcoal-900">
                      {formatINR(book.price)}
                    </td>
                    <td className="px-4 py-3.5 text-charcoal-700">
                      {book.stock}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={isAvail ? 'Available' : 'Out of Stock'}
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge
                        status={book.published ? 'Published' : 'Unpublished'}
                      />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(book)}
                          title={book.published ? 'Unpublish book' : 'Publish book'}
                          className="rounded-lg border border-ivory-300 bg-white p-2 text-charcoal-700 hover:bg-ivory-100"
                        >
                          {book.published ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                        <Link
                          to={`/admin/books/${book.id}/edit`}
                          title="Edit book"
                          className="rounded-lg border border-ivory-300 bg-white p-2 text-maroon-800 hover:bg-maroon-50"
                        >
                          <Edit3 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setBookToDelete(book)}
                          title="Delete or archive book"
                          className="rounded-lg border border-red-200 bg-red-50 p-2 text-red-700 hover:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredBooks.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-6 py-12 text-center text-sm text-charcoal-500"
                  >
                    No books match the selected search or filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 lg:hidden">
        {filteredBooks.map((book) => {
          const isAvail = book.available && book.stock > 0;
          return (
            <div
              key={book.id}
              className="rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft"
            >
              <div className="flex gap-3.5">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="h-20 w-14 shrink-0 rounded bg-ivory-100 object-contain p-0.5"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg font-bold text-charcoal-900">
                    {book.title}
                  </p>
                  <p className="text-xs text-charcoal-500">
                    {book.author} · {book.category}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-maroon-800">
                      {formatINR(book.price)}
                    </span>
                    <span className="text-xs text-charcoal-500">
                      Stock: {book.stock}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-ivory-200 pt-3">
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge status={isAvail ? 'Available' : 'Out of Stock'} />
                  <StatusBadge
                    status={book.published ? 'Published' : 'Unpublished'}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(book)}
                    className="rounded-lg border border-ivory-300 px-2.5 py-1.5 text-xs font-semibold text-charcoal-700"
                  >
                    {book.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <Link
                    to={`/admin/books/${book.id}/edit`}
                    className="rounded-lg border border-maroon-200 bg-maroon-50 px-2.5 py-1.5 text-xs font-semibold text-maroon-800"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => setBookToDelete(book)}
                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {bookToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-ivory-300 bg-white p-6 shadow-xl">
            <h3 className="font-serif text-xl font-bold text-charcoal-900">
              Remove &ldquo;{bookToDelete.title}&rdquo;?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-charcoal-600">
              Choose whether to <strong>Archive</strong> this book (hides it from the storefront while keeping it in records) or <strong>Delete Permanently</strong> (removes it from the database; past order snapshots remain intact).
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setBookToDelete(null)}
                className="rounded-lg border border-ivory-300 bg-white px-4 py-2 text-sm font-medium text-charcoal-700 hover:bg-ivory-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleBookRemoval('archive')}
                className="rounded-lg border border-gold-400 bg-gold-50 px-4 py-2 text-sm font-semibold text-charcoal-900 hover:bg-gold-100"
              >
                Archive
              </button>
              <button
                type="button"
                onClick={() => handleBookRemoval('delete')}
                className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
