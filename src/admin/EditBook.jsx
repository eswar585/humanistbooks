import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import BookForm from './BookForm';

export default function EditBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { books, updateBook } = useStore();
  const { showToast } = useToast();

  const book = books.find((b) => b.id === id) || null;

  if (!book) {
    return (
      <div className="rounded-2xl border border-ivory-300 bg-white p-10 text-center">
        <h2 className="font-serif text-2xl font-bold text-maroon-900">
          Book Not Found
        </h2>
        <p className="mt-2 text-sm text-charcoal-600">
          This book may have been deleted or archived.
        </p>
        <Link
          to="/admin/books"
          className="mt-5 inline-flex rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50"
        >
          Back to Manage Books
        </Link>
      </div>
    );
  }

  const handleUpdate = async (updates) => {
    try {
      const updated = await updateBook(book.id, updates);
      showToast(`"${updated.title}" has been updated.`, 'success');
      navigate('/admin/books');
    } catch (err) {
      showToast(err.message || 'Failed to update book.', 'error');
    }
  };

  return (
    <BookForm
      initialBook={book}
      submitLabel="Update Book"
      onSubmit={handleUpdate}
    />
  );
}
