import { ConflictPayload, Book } from '../types/types';
import seedData from '../data/books.json';

let serverBooks: Map<string, Book> = new Map(
  seedData.map(book => [book.id, book]),
);

let isSaving = false;
const saveQueue: Array<{
  book: Book;
  resolve: (book: Book) => void;
  reject: (error: Error | ConflictPayload) => void;
}> = [];

const processQueue = async () => {
  if (isSaving || saveQueue.length === 0) {
    return;
  }

  isSaving = true;
  const { book: clientBook, resolve, reject } = saveQueue.shift()!;

  try {
    const result = await saveBooks(clientBook);
    resolve(result);
  } catch (error) {
    reject(error as Error | ConflictPayload);
  } finally {
    isSaving = false;
    processQueue();
  }
};

const saveBooks = (clientBook: Book): Promise<Book> => {
  return new Promise((resolve, reject) => {
    const delay = Math.floor(Math.random() * 500) + 400;

    setTimeout(() => {
      if (Math.random() < 0.15) {
        return reject(
          new Error('Sync failed due to a transient server error.'),
        );
      }

      const serverBook = serverBooks.get(clientBook.id);

      if (!serverBook) {
        return reject(new Error('Book not found on server.'));
      }

      if (clientBook.version < serverBook.version) {
        const conflict: ConflictPayload = {
          serverBook: serverBook,
          clientBook: clientBook,
        };
        return reject(conflict);
      }

      const newVersion = serverBook.version + 1;
      const savedBook: Book = {
        ...clientBook,
        version: newVersion,
      };

      serverBooks.set(savedBook.id, savedBook);
      resolve(savedBook);
    }, delay);
  });
};

export const saveBook = (book: Book): Promise<Book> => {
  return new Promise((resolve, reject) => {
    saveQueue.push({ book, resolve, reject });
    processQueue();
  });
};

export const loadBooks = (): Promise<Book[]> => {
  return new Promise(resolve => {
    setTimeout(() => {
      resolve(Array.from(serverBooks.values()));
    }, 500);
  });
};

export const reloadBooks = (): Promise<Book[]> => {
  const firstBook = serverBooks.get('1');
  if (firstBook) {
    serverBooks.set('1', {
      ...firstBook,
      notes: 'Updated by another user on refresh!',
      version: firstBook.version + 1,
    });
  }

  return loadBooks();
};
