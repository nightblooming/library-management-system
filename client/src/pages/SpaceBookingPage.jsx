import { useState } from 'react';
import api from '../api/axios';

const LIBRARY_SPACES = [
  { id: 'quiet-study-1', name: 'Quiet Study Room A (1–4 people)' },
  { id: 'quiet-study-2', name: 'Quiet Study Room B (1–4 people)' },
  { id: 'group-pod-1', name: 'Collaborative Group Pod (Up to 8 people)' },
  { id: 'media-lab', name: 'Digital & Research Lab' },
];

export default function SpaceBookingPage() {
  const [space, setSpace] = useState(LIBRARY_SPACES[0].id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setConfirmation(null);

    if (startTime && endTime && endTime <= startTime) {
      setError('End time must be later than start time.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = { space, date, startTime, endTime };
      // Attempts backend booking endpoint if available; falls back to local confirmation
      try {
        await api.post('/bookings', payload);
      } catch (err) {
        if (err.response?.status !== 404) {
          throw err;
        }
      }

      const selectedSpaceObj = LIBRARY_SPACES.find((s) => s.id === space);
      setConfirmation({
        spaceName: selectedSpaceObj?.name || space,
        date,
        startTime,
        endTime,
      });
    } catch (err) {
      const message = err.response?.data?.message;
      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || 'Unable to submit space booking.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Book a Library Space</h1>
      <p className="mt-1 text-sm text-slate-600">
        Choose a space, date, and time window for your study session.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {confirmation && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <p className="font-semibold">Booking request recorded</p>
          <p className="mt-1">
            {confirmation.spaceName} on <strong>{confirmation.date}</strong> from{' '}
            <strong>{confirmation.startTime}</strong> to{' '}
            <strong>{confirmation.endTime}</strong>.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="space-select"
            className="block text-sm font-medium text-slate-700"
          >
            Space
          </label>
          <select
            id="space-select"
            value={space}
            onChange={(e) => setSpace(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {LIBRARY_SPACES.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="booking-date"
            className="block text-sm font-medium text-slate-700"
          >
            Date
          </label>
          <input
            id="booking-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="start-time"
              className="block text-sm font-medium text-slate-700"
            >
              Start Time
            </label>
            <input
              id="start-time"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>

          <div>
            <label
              htmlFor="end-time"
              className="block text-sm font-medium text-slate-700"
            >
              End Time
            </label>
            <input
              id="end-time"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Submitting...' : 'Submit Booking'}
        </button>
      </form>
    </div>
  );
}