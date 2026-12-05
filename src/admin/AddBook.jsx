import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import BookForm from './BookForm';

export default function AddBook() {
  const navigate = useNavigate();
  const { addBook } = useStore();
  const { showToast } = useToast();

  const handleCreate = async (bookData) => {
    try {
      const created = await addBook(bookData);
      showToast(`"${created.title}" has been added to the bookstore.`, 'success');
      navigate('/admin/books');
    } catch (err) {
      showToast(err.message || 'Failed to add book.', 'error');
    }
  };

  return <BookForm submitLabel="Save Book" onSubmit={handleCreate} />;
}
