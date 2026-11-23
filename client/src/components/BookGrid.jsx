/*
Fetches matching books from GET /books whenever genreId or search changes, handles loading (with a skeleton UI), API errors, empty states, and client-side sorting by title or author.
*/
import { useEffect, useMemo, useState } from 'react';
import api from '../api/axios';
import BookCard from './BookCard';

export default function BookGrid({ genreId, search, sortBy }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchBooks() {
      setLoading(true);
      setError('');

      try {
        const params = {};
        if (genreId) params.genreId = genreId;
        if (search) params.search = search;

        const response = await api.get('/books', { params });
        // Compatible with both paginated ({ data: [...] }) and array responses
        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.data || [];

        if (isMounted) {
          setBooks(list);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Failed to load books. Make sure the backend server is running.',
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchBooks();
    return () => {
      isMounted = false;
    };
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    if (!sortBy) return books;
    return [...books].sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'author') return a.author.localeCompare(b.author);
      return 0;
    });
  }, [books, sortBy]);

  if (loading) {
    return (
      <div
        aria-label="Loading books"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-3 h-5 w-24 rounded-full bg-slate-200" />
            <div className="mb-2 h-6 w-3/4 rounded bg-slate-200" />
            <div className="h-4 w-1/2 rounded bg-slate-200" />
            <div className="mt-6 h-3 w-1/3 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center text-rose-700">
        <p className="font-medium">Unable to load catalog</p>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
        <p className="text-lg font-medium text-slate-800">No books found</p>
        <p className="mt-1 text-sm text-slate-500">
          Try clearing your search term or selecting a different genre.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}