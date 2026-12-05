import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ImagePlus, Loader2, Save } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { readFileAsDataUrl } from '../utils/formatters';

const PRESET_COVERS = [
  { label: 'Maroon Classic', url: '/covers/foundations-humanist.svg' },
  { label: 'Navy Philosophy', url: '/covers/reason-inquiry.svg' },
  { label: 'Sage Reform', url: '/covers/voices-awakening.svg' },
  { label: 'Ivory Monograph', url: '/covers/educating-mind.svg' },
];

export default function BookForm({ initialBook = null, onSubmit, submitLabel }) {
  const { categories } = useStore();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: initialBook?.title || '',
    author: initialBook?.author || '',
    price: initialBook?.price ?? '',
    category: initialBook?.category || categories[0]?.name || 'Humanism & Ethics',
    stock: initialBook?.stock ?? 10,
    available: initialBook?.available ?? true,
    published: initialBook?.published ?? true,
    featured: initialBook?.featured ?? false,
    coverImage: initialBook?.coverImage || '/covers/foundations-humanist.svg',
    description: initialBook?.description || '',
    pages: initialBook?.pages ?? 200,
    language: initialBook?.language || 'English',
    isbn: initialBook?.isbn || '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'].includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        coverImage: 'Please select a JPG, PNG, WebP, or SVG image.',
      }));
      return;
    }
    const dataUrl = await readFileAsDataUrl(file);
    setForm((prev) => ({ ...prev, coverImage: dataUrl }));
    setErrors((prev) => ({ ...prev, coverImage: '' }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Book title is required.';
    if (!form.author.trim()) next.author = 'Author name is required.';
    if (form.price === '' || Number(form.price) <= 0) {
      next.price = 'Price must be greater than ₹0.';
    }
    if (form.stock === '' || Number(form.stock) < 0) {
      next.stock = 'Stock quantity cannot be negative.';
    }
    if (!form.category) next.category = 'Please choose a category.';
    if (!form.description.trim()) next.description = 'Description is required.';

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    const stockNum = Number(form.stock);
    setSubmitting(true);
    try {
      await onSubmit({
        ...form,
        price: Number(form.price),
        stock: stockNum,
        available: stockNum > 0 ? form.available : false,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/admin/books"
        className="inline-flex items-center gap-2 text-sm font-medium text-charcoal-600 hover:text-maroon-800"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Manage Books</span>
      </Link>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-ivory-300 bg-white p-6 shadow-soft sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Cover Upload & Preview */}
          <div className="lg:col-span-4 space-y-4">
            <label className="block text-sm font-semibold text-charcoal-800">
              Book Cover Image
            </label>
            <div className="flex aspect-[3/4] items-center justify-center rounded-2xl border border-ivory-300 bg-ivory-50 p-4">
              <img
                src={form.coverImage}
                alt="Book cover preview"
                className="h-full w-auto rounded object-contain shadow-md"
              />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.svg,image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-ivory-300 bg-ivory-50 px-4 py-2.5 text-xs font-semibold text-maroon-800 hover:bg-ivory-200"
            >
              <ImagePlus className="h-4 w-4" />
              <span>Upload Cover Image</span>
            </button>

            <div>
              <p className="text-[11px] font-medium text-charcoal-500 mb-1.5">
                Or choose a quick preset cover:
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {PRESET_COVERS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, coverImage: preset.url }))
                    }
                    className={`rounded-lg border px-2 py-1.5 text-[11px] font-medium ${
                      form.coverImage === preset.url
                        ? 'border-maroon-800 bg-maroon-50 text-maroon-800'
                        : 'border-ivory-300 bg-white text-charcoal-600 hover:bg-ivory-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {errors.coverImage && (
              <p className="text-xs text-red-700">{errors.coverImage}</p>
            )}
          </div>

          {/* Book Fields */}
          <div className="lg:col-span-8 space-y-4">
            <div>
              <label htmlFor="book-title" className="block text-sm font-medium text-charcoal-800">
                Book Title <span className="text-red-600">*</span>
              </label>
              <input
                id="book-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-700">{errors.title}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="book-author" className="block text-sm font-medium text-charcoal-800">
                  Author <span className="text-red-600">*</span>
                </label>
                <input
                  id="book-author"
                  type="text"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
                />
                {errors.author && (
                  <p className="mt-1 text-xs text-red-700">{errors.author}</p>
                )}
              </div>

              <div>
                <label htmlFor="book-category" className="block text-sm font-medium text-charcoal-800">
                  Category <span className="text-red-600">*</span>
                </label>
                <select
                  id="book-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 bg-white px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.name}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-red-700">{errors.category}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="book-price" className="block text-sm font-medium text-charcoal-800">
                  Price (₹) <span className="text-red-600">*</span>
                </label>
                <input
                  id="book-price"
                  type="number"
                  min="1"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
                />
                {errors.price && (
                  <p className="mt-1 text-xs text-red-700">{errors.price}</p>
                )}
              </div>

              <div>
                <label htmlFor="book-stock" className="block text-sm font-medium text-charcoal-800">
                  Stock Quantity <span className="text-red-600">*</span>
                </label>
                <input
                  id="book-stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => {
                    const val = e.target.value;
                    const num = Number(val);
                    setForm((prev) => ({
                      ...prev,
                      stock: val,
                      available: num > 0 ? prev.available : false,
                    }));
                  }}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
                />
                {errors.stock && (
                  <p className="mt-1 text-xs text-red-700">{errors.stock}</p>
                )}
                {Number(form.stock) === 0 && (
                  <p className="mt-1 text-xs text-amber-700">
                    Stock is 0 — book will automatically be marked Out of Stock.
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="book-language" className="block text-sm font-medium text-charcoal-800">
                  Language
                </label>
                <input
                  id="book-language"
                  type="text"
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2 text-sm focus:border-maroon-700 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="book-pages" className="block text-sm font-medium text-charcoal-800">
                  Pages
                </label>
                <input
                  id="book-pages"
                  type="number"
                  min="1"
                  value={form.pages}
                  onChange={(e) => setForm({ ...form, pages: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2 text-sm focus:border-maroon-700 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="book-isbn" className="block text-sm font-medium text-charcoal-800">
                  ISBN
                </label>
                <input
                  id="book-isbn"
                  type="text"
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2 text-sm focus:border-maroon-700 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="book-description" className="block text-sm font-medium text-charcoal-800">
                Description <span className="text-red-600">*</span>
              </label>
              <textarea
                id="book-description"
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-ivory-300 px-3.5 py-2.5 text-sm focus:border-maroon-700 focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-red-700">{errors.description}</p>
              )}
            </div>

            {/* Toggles */}
            <div className="grid gap-3 rounded-xl border border-ivory-200 bg-ivory-50 p-4 sm:grid-cols-3">
              <label className="flex items-start gap-2.5 text-sm font-medium text-charcoal-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Number(form.stock) > 0 && form.available}
                  disabled={Number(form.stock) <= 0}
                  onChange={(e) =>
                    setForm({ ...form, available: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-ivory-300 text-maroon-800 focus:ring-maroon-700"
                />
                <span>
                  <span className="block font-semibold">Available</span>
                  <span className="block text-[11px] font-normal text-charcoal-500">
                    Allows customers to add to cart &amp; order (auto-off when stock is 0).
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-sm font-medium text-charcoal-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.published}
                  onChange={(e) =>
                    setForm({ ...form, published: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-ivory-300 text-maroon-800 focus:ring-maroon-700"
                />
                <span>
                  <span className="block font-semibold">Published</span>
                  <span className="block text-[11px] font-normal text-charcoal-500">
                    Shows the book on the public website. Uncheck to hide as a draft.
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-sm font-medium text-charcoal-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm({ ...form, featured: e.target.checked })
                  }
                  className="mt-0.5 h-4 w-4 rounded border-ivory-300 text-maroon-800 focus:ring-maroon-700"
                />
                <span>
                  <span className="block font-semibold">Featured on Home</span>
                  <span className="block text-[11px] font-normal text-charcoal-500">
                    Highlights this book in the Featured Books section on the Home page.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex justify-end gap-3 border-t border-ivory-200 pt-5">
              <Link
                to="/admin/books"
                className="rounded-xl border border-ivory-300 bg-white px-5 py-2.5 text-sm font-semibold text-charcoal-700 hover:bg-ivory-100"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-maroon-800 px-6 py-2.5 text-sm font-semibold text-ivory-50 shadow-soft hover:bg-maroon-700 disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    <span>{submitLabel}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
