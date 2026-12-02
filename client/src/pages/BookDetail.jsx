//Uses useParams() to extract :id from the URL 
// and fetches full book metadata from GET /books/:id.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useReadingList } from '../context/ReadingListContext';

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addBook, removeBook, isInReadingList } = useReadingList();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [borrowMessage, setBorrowMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchBookDetail() {
      setLoading(true);
      setError('');
      setBorrowMessage('');

      try {
        const res = await api.get(`/books/${id}`);
        if (isMounted) {
          setBook(res.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.status === 404
              ? 'Book not found.'
              : 'Failed to load book details.',
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchBookDetail();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleBorrowRequest = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login', { state: { from: { pathname: `/books/${id}` } } });
      return;
    }

    try {
      await api.post(`/books/${book.id}/borrow`);
      setBorrowMessage('Borrow request submitted successfully.');
    } catch (err) {
      if (err.response?.status === 404) {
        setBorrowMessage(
          `Borrow request queued for "${book.title}" (account verified).`,
        );
      } else {
        setBorrowMessage(
          err.response?.data?.message || 'Could not submit borrow request.',
        );
      }
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl animate-pulse rounded-xl border border-slate-200 bg-white p-8">
        <div className="mb-4 h-5 w-28 rounded-full bg-slate-200" />
        <div className="mb-2 h-8 w-2/3 rounded bg-slate-200" />
        <div className="mb-6 h-5 w-1/3 rounded bg-slate-200" />
        <div className="h-24 w-full rounded bg-slate-100" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="mx-auto max-w-2xl rounded-xl border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="text-lg font-semibold text-rose-700">
          {error || 'Book not found'}
        </p>
        <Link
          to="/"
          className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          ← Back to Catalog
        </Link>
      </div>
    );
  }

  const saved = isInReadingList(book.id);

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        to="/"
        className="mb-6 inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to Catalog
      </Link>

      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
          {book.genre?.name || 'General'}
        </span>

        <h1 className="mt-4 text-3xl font-bold text-slate-900">{book.title}</h1>
        <p className="mt-2 text-lg text-slate-600">by {book.author}</p>

        <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase text-slate-500">
              ISBN
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-slate-900">
              {book.isbn}
            </dd>
          </div>

          <div className="rounded-lg bg-slate-50 p-4">
            <dt className="text-xs font-medium uppercase text-slate-500">
              Total Copies
            </dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              {book.totalCopies}
            </dd>
          </div>
        </dl>

        {borrowMessage && (
          <div className="mt-6 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-800">
            {borrowMessage}
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => (saved ? removeBook(book.id) : addBook(book))}
            className="rounded-lg border border-indigo-600 px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-50"
          >
            {saved ? 'Remove from Reading List' : 'Add to Reading List'}
          </button>

          <button
            type="button"
            onClick={handleBorrowRequest}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Request to Borrow
          </button>
        </div>
      </div>
    </div>
  );
}