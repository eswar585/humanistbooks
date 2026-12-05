import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookX, SlidersHorizontal } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import BookCard from '../components/BookCard';
import SearchBar from '../components/SearchBar';

export default function Books() {
  const { publishedBooks, categories } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get('category') || 'All'
  );
  const [sortBy, setSortBy] = useState(searchParams.get('sort') || 'newest');

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  const handleSortChange = (val) => {
    setSortBy(val);
    const next = new URLSearchParams(searchParams);
    next.set('sort', val);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('newest');
    setSearchParams({}, { replace: true });
  };

  const filteredBooks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const filtered = publishedBooks.filter((book) => {
      const matchesCategory =
        selectedCategory === 'All' || book.category === selectedCategory;
      const matchesSearch =
        !query ||
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else {
      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return sorted;
  }, [publishedBooks, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="border-b border-ivory-300 pb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-gold-600">
          Bookstore Catalogue
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-maroon-900 sm:text-4xl">
          All Published Books
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-charcoal-600">
          Browse our collection of publications on humanism, philosophy, ethics, social reform, and education.
        </p>
      </div>

      {/* Filters and Search Toolbar */}
      <div className="mt-6 grid gap-4 rounded-2xl border border-ivory-300 bg-white p-4 shadow-soft md:grid-cols-12 md:items-center">
        <div className="md:col-span-5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search by book title or author..."
          />
        </div>

        <div className="md:col-span-4">
          <label htmlFor="category-filter" className="sr-only">
            Filter by category
          </label>
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 shrink-0 text-charcoal-500" />
            <select
              id="category-filter"
              value={selectedCategory}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-charcoal-800 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="md:col-span-3">
          <label htmlFor="sort-books" className="sr-only">
            Sort books
          </label>
          <select
            id="sort-books"
            value={sortBy}
            onChange={(e) => handleSortChange(e.target.value)}
            className="w-full rounded-xl border border-ivory-300 bg-ivory-50 px-3.5 py-2.5 text-sm text-charcoal-800 focus:border-maroon-700 focus:outline-none focus:ring-2 focus:ring-maroon-700/15"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-charcoal-600">
        <p>
          Showing <span className="font-semibold text-charcoal-900">{filteredBooks.length}</span>{' '}
          {filteredBooks.length === 1 ? 'book' : 'books'}
          {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
        </p>
        {(searchQuery || selectedCategory !== 'All' || sortBy !== 'newest') && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-maroon-800 underline underline-offset-4 hover:text-maroon-600"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid or Empty State */}
      {filteredBooks.length > 0 ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ivory-300 bg-white px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ivory-100 text-maroon-800">
            <BookX className="h-7 w-7" />
          </div>
          <h2 className="mt-4 font-serif text-2xl font-bold text-charcoal-900">
            No matching books found
          </h2>
          <p className="mt-2 max-w-md text-sm text-charcoal-600">
            We could not find any published books matching your current search or category selection. Try clearing the filters to explore our full catalogue.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 rounded-xl bg-maroon-800 px-5 py-2.5 text-sm font-semibold text-ivory-50 hover:bg-maroon-700"
          >
            Show All Books
          </button>
        </div>
      )}
    </div>
  );
}
