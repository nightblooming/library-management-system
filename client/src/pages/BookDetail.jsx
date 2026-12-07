//Uses useParams() to extract :id from the URL 
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useReadingList } from '../context/ReadingListContext';

function StarDisplay({ rating, size = 'text-base' }) {
  const rounded = Math.round(Number(rating) || 0);
  return (
    <span
      aria-label={`${rating} out of 5 stars`}
      className={`inline-flex items-center gap-0.5 ${size}`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={star <= rounded ? 'text-amber-400' : 'text-slate-300'}
        >
          ★
        </span>
      ))}
    </span>
  );
}

export default function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addBook, removeBook, isInReadingList } = useReadingList();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [borrowMessage, setBorrowMessage] = useState('');

  // Reviews state
  const [reviewSummary, setReviewSummary] = useState({
    averageRating: 0,
    count: 0,
    reviews: [],
  });
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const [token, setToken] = useState(() => localStorage.getItem('token'));

  useEffect(() => {
    const syncAuth = () => setToken(localStorage.getItem('token'));
    window.addEventListener('storage', syncAuth);
    window.addEventListener('auth-change', syncAuth);
    return () => {
      window.removeEventListener('storage', syncAuth);
      window.removeEventListener('auth-change', syncAuth);
    };
  }, []);

  const fetchReviews = useCallback(async () => {
    setReviewsLoading(true);
    try {
      const res = await api.get(`/books/${id}/reviews`);
      setReviewSummary({
        averageRating: res.data?.averageRating ?? 0,
        count: res.data?.count ?? 0,
        reviews: Array.isArray(res.data?.reviews) ? res.data.reviews : [],
      });
    } catch {
      // Keep default empty state if reviews endpoint fails
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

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
    fetchReviews();

    return () => {
      isMounted = false;
    };
  }, [id, fetchReviews]);

  const handleBorrowRequest = async () => {
    if (!token) {
      navigate('/login', { state: { from: { pathname: `/books/${id}` } } });
      return;
    }

    try {
      await api.post('/borrow-requests', { bookId: Number(book.id) });
      setBorrowMessage('Borrow request submitted successfully.');
    } catch (err) {
      const message = err.response?.data?.message;
      setBorrowMessage(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Could not submit borrow request.',
      );
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');
    setReviewSuccess('');

    if (!comment.trim()) {
      setReviewError('Please enter a short review comment.');
      return;
    }

    setSubmittingReview(true);
    try {
      await api.post(`/books/${id}/reviews`, {
        rating: Number(rating),
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
      setReviewSuccess('Thank you! Your review has been posted.');
      await fetchReviews();
    } catch (err) {
      const message = err.response?.data?.message;
      setReviewError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Failed to submit review.',
      );
    } finally {
      setSubmittingReview(false);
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
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to Catalog
      </Link>

      {/* Book Information Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            {book.genre?.name || 'General'}
          </span>

          <div className="flex items-center gap-2 text-sm text-slate-600">
            <StarDisplay rating={reviewSummary.averageRating} />
            <span className="font-semibold text-slate-900">
              {reviewSummary.averageRating > 0
                ? reviewSummary.averageRating.toFixed(1)
                : 'No ratings'}
            </span>
            <span className="text-slate-400">
              ({reviewSummary.count}{' '}
              {reviewSummary.count === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        </div>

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

      {/* Patron Reviews & Rating Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Patron Reviews
            </h2>
            <p className="text-sm text-slate-500">
              Average rating:{' '}
              <strong className="text-slate-800">
                {reviewSummary.averageRating > 0
                  ? `${reviewSummary.averageRating.toFixed(1)} / 5`
                  : 'No ratings yet'}
              </strong>
            </p>
          </div>
          <StarDisplay rating={reviewSummary.averageRating} size="text-xl" />
        </div>

        {/* Review Submission Form (Logged-in users) or Login Prompt */}
        {token ? (
          <form
            onSubmit={handleReviewSubmit}
            className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-5"
          >
            <h3 className="text-sm font-semibold text-slate-900">
              Leave a Rating & Review
            </h3>

            {reviewError && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700">
                {reviewError}
              </div>
            )}

            {reviewSuccess && (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-700">
                {reviewSuccess}
              </div>
            )}

            <div className="mt-3">
              <label className="block text-xs font-medium text-slate-600">
                Your Rating
              </label>
              <div
                role="radiogroup"
                aria-label="Star rating"
                className="mt-1 flex items-center gap-1"
              >
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoveredStar || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoveredStar(star)}
                      onMouseLeave={() => setHoveredStar(0)}
                      aria-label={`${star} ${star === 1 ? 'star' : 'stars'}`}
                      className={`text-2xl transition focus:outline-none ${
                        active
                          ? 'text-amber-400 scale-105'
                          : 'text-slate-300 hover:text-amber-300'
                      }`}
                    >
                      ★
                    </button>
                  );
                })}
                <span className="ml-2 text-xs font-medium text-slate-600">
                  {rating} / 5
                </span>
              </div>
            </div>

            <div className="mt-3">
              <label
                htmlFor="review-comment"
                className="block text-xs font-medium text-slate-600"
              >
                Your Review
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your thoughts about this book..."
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <div className="mt-6 rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-sm text-slate-600">
            <Link
              to="/login"
              state={{ from: { pathname: `/books/${id}` } }}
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in
            </Link>{' '}
            to rate and review this book.
          </div>
        )}

        {/* Existing Reviews List */}
        <div className="mt-6 space-y-4">
          {reviewsLoading ? (
            <p className="text-sm text-slate-500">Loading reviews...</p>
          ) : reviewSummary.reviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              No reviews yet. Be the first patron to review this book!
            </p>
          ) : (
            reviewSummary.reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-lg border border-slate-100 bg-slate-50/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {review.user?.name || 'Library Patron'}
                    </span>
                    <StarDisplay rating={review.rating} size="text-sm" />
                  </div>
                  {review.createdAt && (
                    <time className="text-xs text-slate-400">
                      {new Date(review.createdAt).toLocaleDateString()}
                    </time>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </section>
    </div>
  );
}