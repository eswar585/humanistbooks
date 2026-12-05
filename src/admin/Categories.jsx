import React, { useState } from 'react';
import { BookOpen, Edit3, FolderPlus, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useToast } from '../context/ToastContext';
import ConfirmDialog from '../components/ConfirmDialog';
import { formatINR } from '../utils/formatters';

export default function Categories() {
  const { books, categories, addCategory, updateCategory, deleteCategory } =
    useStore();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [editingCat, setEditingCat] = useState(null);
  const [viewingCat, setViewingCat] = useState(null);
  const [catToDelete, setCatToDelete] = useState(null);
  const [error, setError] = useState('');

  const getCategoryBooks = (catName) =>
    books.filter((b) => b.category === catName);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }

    try {
      if (editingCat) {
        await updateCategory(editingCat.id, { name, description });
        showToast(`Category "${name.trim()}" updated.`, 'success');
        setEditingCat(null);
      } else {
        await addCategory({ name, description });
        showToast(`Category "${name.trim()}" added.`, 'success');
      }
      setName('');
      setDescription('');
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (cat) => {
    setEditingCat(cat);
    setName(cat.name);
    setDescription(cat.description || '');
    setError('');
  };

  const cancelEdit = () => {
    setEditingCat(null);
    setName('');
    setDescription('');
    setError('');
  };

  const handleConfirmDelete = async () => {
    if (!catToDelete) return;
    try {
      await deleteCategory(catToDelete.id);
      showToast(`Category "${catToDelete.name}" deleted.`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setCatToDelete(null);
    }
  };

  const viewingBooks = viewingCat ? getCategoryBooks(viewingCat.name) : [];

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Add / Edit Form */}
      <div className="lg:col-span-4">
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft space-y-4"
        >
          <div className="flex items-center gap-2 text-maroon-900">
            <FolderPlus className="h-5 w-5" />
            <h2 className="font-serif text-2xl font-bold">
              {editingCat ? 'Edit Category' : 'Add Category'}
            </h2>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="cat-name" className="block text-sm font-medium text-charcoal-800">
              Category Name <span className="text-red-600">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Science & Society"
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="cat-desc" className="block text-sm font-medium text-charcoal-800">
              Description
            </label>
            <textarea
              id="cat-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of this category..."
              className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="submit"
              className="flex-1 rounded-xl bg-maroon-800 px-4 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
            >
              {editingCat ? 'Update Category' : 'Add Category'}
            </button>
            {editingCat && (
              <button
                type="button"
                onClick={cancelEdit}
                className="rounded-xl border border-ivory-300 px-4 py-2.5 text-sm font-medium text-charcoal-700 hover:bg-ivory-100"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Category List */}
      <div className="lg:col-span-8 space-y-4">
        <div className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft">
          <h2 className="font-serif text-2xl font-bold text-maroon-900">
            Book Categories ({categories.length})
          </h2>
          <p className="mt-1 text-xs text-charcoal-500">
            Unused categories can be deleted. Categories with assigned books can be edited or inspected.
          </p>

          <div className="mt-5 divide-y divide-ivory-200">
            {categories.map((cat) => {
              const catBooks = getCategoryBooks(cat.name);
              const isUnused = catBooks.length === 0;
              return (
                <div
                  key={cat.id}
                  className="flex flex-col justify-between gap-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <h3 className="font-serif text-xl font-bold text-charcoal-900">
                        {cat.name}
                      </h3>
                      <span className="rounded-full bg-ivory-100 px-2.5 py-0.5 text-xs font-semibold text-maroon-800">
                        {catBooks.length} {catBooks.length === 1 ? 'book' : 'books'}
                      </span>
                    </div>
                    {cat.description && (
                      <p className="mt-1 text-xs text-charcoal-600">
                        {cat.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingCat(cat)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-ivory-300 bg-ivory-50 px-3 py-1.5 text-xs font-semibold text-charcoal-800 hover:bg-ivory-200"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>View Books</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      className="inline-flex items-center gap-1 rounded-lg border border-ivory-300 bg-white px-3 py-1.5 text-xs font-semibold text-maroon-800 hover:bg-maroon-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={!isUnused}
                      onClick={() => setCatToDelete(cat)}
                      title={
                        isUnused
                          ? 'Delete unused category'
                          : 'Cannot delete a category that has books'
                      }
                      className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                        isUnused
                          ? 'border-red-200 bg-red-50 text-red-700 hover:bg-red-100'
                          : 'cursor-not-allowed border-ivory-200 bg-ivory-100 text-charcoal-500/60'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Books Drawer / Card */}
        {viewingCat && (
          <div className="rounded-2xl border border-gold-300 bg-white p-6 shadow-soft">
            <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">
                  Category Books
                </p>
                <h3 className="font-serif text-2xl font-bold text-maroon-900">
                  {viewingCat.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingCat(null)}
                className="rounded-lg p-1.5 text-charcoal-500 hover:bg-ivory-100"
                aria-label="Close category books"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {viewingBooks.length === 0 ? (
              <p className="py-6 text-sm text-charcoal-500">
                No books are currently assigned to this category.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-ivory-100">
                {viewingBooks.map((book) => (
                  <li key={book.id} className="flex items-center gap-3 py-3">
                    <img
                      src={book.coverImage}
                      alt={book.title}
                      className="h-12 w-9 rounded bg-ivory-100 object-contain p-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-charcoal-900">
                        {book.title}
                      </p>
                      <p className="text-xs text-charcoal-500">
                        {book.author} · Stock: {book.stock}
                      </p>
                    </div>
                    <span className="text-sm font-bold text-maroon-800">
                      {formatINR(book.price)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(catToDelete)}
        title="Delete Category?"
        message={`Are you sure you want to delete the category "${catToDelete?.name}"?`}
        confirmLabel="Delete Category"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setCatToDelete(null)}
      />
    </div>
  );
}
