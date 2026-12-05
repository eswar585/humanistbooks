import { sampleBooks } from '../data/sampleBooks';
import { sampleCategories } from '../data/sampleCategories';
import { STORAGE_KEYS } from './storageKeys';

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return JSON.parse(JSON.stringify(fallback));
    }
    return JSON.parse(raw);
  } catch {
    return JSON.parse(JSON.stringify(fallback));
  }
};

const writeStorage = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Ensure stock zero always sets available = false
const normalizeBook = (book) => {
  const stockNum = Math.max(0, Number(book.stock) || 0);
  return {
    ...book,
    price: Math.max(0, Number(book.price) || 0),
    stock: stockNum,
    available: stockNum > 0 ? Boolean(book.available) : false,
  };
};

export const mockBookService = {
  getAllBooks({ includeArchived = false } = {}) {
    const books = readStorage(STORAGE_KEYS.BOOKS, sampleBooks).map(normalizeBook);
    if (includeArchived) return books;
    return books.filter((b) => !b.archived);
  },

  getPublishedBooks() {
    return this.getAllBooks({ includeArchived: false }).filter((b) => b.published);
  },

  getBookById(id) {
    const books = this.getAllBooks({ includeArchived: true });
    return books.find((b) => b.id === id) || null;
  },

  createBook(bookInput) {
    const books = readStorage(STORAGE_KEYS.BOOKS, sampleBooks);
    const newBook = normalizeBook({
      id: `book-${Date.now()}`,
      title: bookInput.title.trim(),
      author: bookInput.author.trim(),
      price: Number(bookInput.price),
      category: bookInput.category,
      stock: Number(bookInput.stock),
      available: Number(bookInput.stock) > 0 && bookInput.available !== false,
      published: Boolean(bookInput.published),
      featured: Boolean(bookInput.featured),
      recentlyAdded: bookInput.recentlyAdded !== undefined ? Boolean(bookInput.recentlyAdded) : true,
      archived: false,
      coverImage: bookInput.coverImage || '/covers/foundations-humanist.svg',
      shortDescription:
        bookInput.shortDescription?.trim() ||
        bookInput.description.trim().slice(0, 120) + (bookInput.description.trim().length > 120 ? '...' : ''),
      description: bookInput.description.trim(),
      pages: Number(bookInput.pages) || 200,
      language: bookInput.language?.trim() || 'English',
      isbn: bookInput.isbn?.trim() || '',
      createdAt: new Date().toISOString(),
    });
    const updated = [newBook, ...books];
    writeStorage(STORAGE_KEYS.BOOKS, updated);
    return newBook;
  },

  updateBook(id, updates) {
    const books = readStorage(STORAGE_KEYS.BOOKS, sampleBooks);
    let updatedBook = null;
    const nextBooks = books.map((book) => {
      if (book.id !== id) return book;
      const merged = normalizeBook({
        ...book,
        ...updates,
        shortDescription:
          updates.shortDescription?.trim() ||
          (updates.description
            ? updates.description.trim().slice(0, 120) + (updates.description.trim().length > 120 ? '...' : '')
            : book.shortDescription),
      });
      updatedBook = merged;
      return merged;
    });
    writeStorage(STORAGE_KEYS.BOOKS, nextBooks);
    return updatedBook;
  },

  togglePublish(id) {
    const books = readStorage(STORAGE_KEYS.BOOKS, sampleBooks);
    let updatedBook = null;
    const next = books.map((book) => {
      if (book.id !== id) return book;
      updatedBook = { ...book, published: !book.published };
      return updatedBook;
    });
    writeStorage(STORAGE_KEYS.BOOKS, next);
    return updatedBook;
  },

  /**
   * Archives book (hiding it from active catalogues) or permanently deletes it.
   */
  deleteOrArchiveBook(id, mode = 'archive') {
    const books = readStorage(STORAGE_KEYS.BOOKS, sampleBooks);
    if (mode === 'archive') {
      const next = books.map((b) =>
        b.id === id ? { ...b, archived: true, published: false, available: false } : b
      );
      writeStorage(STORAGE_KEYS.BOOKS, next);
      return { action: 'archived' };
    }
    const next = books.filter((b) => b.id !== id);
    writeStorage(STORAGE_KEYS.BOOKS, next);
    return { action: 'deleted' };
  },

  decrementStockForItems(items) {
    const books = readStorage(STORAGE_KEYS.BOOKS, sampleBooks);
    const qtyMap = new Map(items.map((item) => [item.bookId || item.id, item.quantity]));
    const next = books.map((book) => {
      const orderedQty = qtyMap.get(book.id);
      if (!orderedQty) return book;
      const newStock = Math.max(0, Number(book.stock) - orderedQty);
      return normalizeBook({
        ...book,
        stock: newStock,
        available: newStock > 0 ? book.available : false,
      });
    });
    writeStorage(STORAGE_KEYS.BOOKS, next);
  },

  // Categories
  getCategories() {
    return readStorage(STORAGE_KEYS.CATEGORIES, sampleCategories);
  },

  addCategory({ name, description }) {
    const categories = this.getCategories();
    const trimmed = name.trim();
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      throw new Error('A category with this name already exists.');
    }
    const newCat = {
      id: `cat-${Date.now()}`,
      name: trimmed,
      slug: trimmed
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
      description: description?.trim() || '',
    };
    const next = [...categories, newCat];
    writeStorage(STORAGE_KEYS.CATEGORIES, next);
    return newCat;
  },

  updateCategory(id, { name, description }) {
    const categories = this.getCategories();
    const existing = categories.find((c) => c.id === id);
    if (!existing) throw new Error('Category not found.');

    const trimmed = name.trim();
    if (
      categories.some((c) => c.id !== id && c.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      throw new Error('Another category with this name already exists.');
    }

    const oldName = existing.name;
    const nextCategories = categories.map((c) =>
      c.id === id
        ? {
            ...c,
            name: trimmed,
            slug: trimmed
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/(^-|-$)/g, ''),
            description: description?.trim() ?? c.description,
          }
        : c
    );
    writeStorage(STORAGE_KEYS.CATEGORIES, nextCategories);

    // Keep book category names synchronized if renamed
    if (oldName !== trimmed) {
      const books = readStorage(STORAGE_KEYS.BOOKS, sampleBooks).map((b) =>
        b.category === oldName ? { ...b, category: trimmed } : b
      );
      writeStorage(STORAGE_KEYS.BOOKS, books);
    }

    return nextCategories.find((c) => c.id === id);
  },

  deleteCategory(id) {
    const categories = this.getCategories();
    const target = categories.find((c) => c.id === id);
    if (!target) throw new Error('Category not found.');

    const books = this.getAllBooks({ includeArchived: false });
    const count = books.filter((b) => b.category === target.name).length;
    if (count > 0) {
      throw new Error(
        `Cannot delete "${target.name}" because ${count} book(s) are currently assigned to it.`
      );
    }

    const next = categories.filter((c) => c.id !== id);
    writeStorage(STORAGE_KEYS.CATEGORIES, next);
    return true;
  },
};
