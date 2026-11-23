/*Renders one book; used with a key prop equal to the book's id when mapped.
Encapsulates the visual card for a single book and links directly to /books/:id when clicked. */
import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const copies = book.availableCopies ?? book.totalCopies ?? 0;

  return (
    <Link
      to={`/books/${book.id}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
    >
      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            {book.genre?.name || 'General'}
          </span>
          <span
            className={`text-xs font-medium ${
              copies > 0 ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {copies > 0 ? `${copies} available` : 'Checked out'}
          </span>
        </div>

        <h3 className="line-clamp-2 text-lg font-semibold text-slate-900 group-hover:text-indigo-600">
          {book.title}
        </h3>
        <p className="mt-1 text-sm text-slate-600">by {book.author}</p>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-400">
        ISBN: {book.isbn}
      </div>
    </Link>
  );
}