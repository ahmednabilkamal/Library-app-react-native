import { create } from 'zustand';

import { Book } from '../types/types';
import { loadBooks, saveBook, reloadBooks } from '../api/sync';

interface BookState {
  books: Book[];
  isLoading: boolean;
  error: string | null;
  fetchBooks: (isRefresh?: boolean) => Promise<void>;
  updateBookOptimistic: (
    bookId: string,
    updates: Partial<Book>,
  ) => Promise<Book | null>;
  undoHistory: Map<string, Book>;
}

export const useBookStore = create<BookState>((set, get) => ({
  books: [],
  isLoading: false,
  error: null,
  undoHistory: new Map(),

  fetchBooks: async (isRefresh = false) => {
    set({ isLoading: true, error: null });
    try {
      const fetcher = isRefresh ? reloadBooks : loadBooks;
      const data = await fetcher();
      set({ books: data, isLoading: false });
    } catch (err) {
      set({ error: 'Failed to load books.', isLoading: false });
    }
  },

  updateBookOptimistic: async (bookId, updates) => {
    const { books, undoHistory } = get();
    const currentBook = books.find(b => b.id === bookId);

    if (!currentBook) return null;

    if (
      !undoHistory.has(bookId) ||
      JSON.stringify(currentBook) !== JSON.stringify(undoHistory.get(bookId))
    ) {
      undoHistory.set(bookId, currentBook);
      set({ undoHistory: new Map(undoHistory) });
    }

    const optimisticBook: Book = { ...currentBook, ...updates };
    set(state => ({
      books: state.books.map(b => (b.id === bookId ? optimisticBook : b)),
    }));

    try {
      const savedBook = await saveBook(optimisticBook);

      set(state => ({
        books: state.books.map(b => (b.id === savedBook.id ? savedBook : b)),
      }));

      get().undoHistory.delete(bookId);
      set({ undoHistory: new Map(get().undoHistory) });

      return savedBook;
    } catch (e) {
      const error = e as any;

      if (error.serverBook && error.clientBook) {
        const originalBook = undoHistory.get(bookId) || currentBook;

        set(state => ({
          books: state.books.map(b => (b.id === bookId ? originalBook : b)),
        }));

        throw error;
      }
      const originalBook = undoHistory.get(bookId) || currentBook;

      set(state => ({
        books: state.books.map(b => (b.id === bookId ? originalBook : b)),
      }));

      throw error;
    }
  },
}));
