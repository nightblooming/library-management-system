import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useReadingList } from '../context/ReadingListContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { items: guestItems, mergeList } = useReadingList();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await api.post('/auth/login', { email, password });
      const data = response.data || {};
      const token = data.access_token || data.accessToken || data.token;

      if (!token) {
        throw new Error('Authentication token was not returned by the server.');
      }

      localStorage.setItem('token', token);
      if (data.user) {
        localStorage.setItem('user', JSON.stringify(data.user));
      }

      // Merge guest reading list items into user-scoped storage on login
      const userId = data.user?.id ?? data.user?.email ?? email;
      if (userId) {
        const accountKey = `library_reading_list_${userId}`;
        let savedAccountItems = [];
        try {
          const raw = localStorage.getItem(accountKey);
          if (raw) savedAccountItems = JSON.parse(raw) || [];
        } catch {
          savedAccountItems = [];
        }

        const combinedMap = new Map();
        for (const item of savedAccountItems) {
          if (item && item.id !== undefined) combinedMap.set(item.id, item);
        }
        for (const item of guestItems) {
          if (item && item.id !== undefined) combinedMap.set(item.id, item);
        }

        const merged = Array.from(combinedMap.values());
        localStorage.setItem(accountKey, JSON.stringify(merged));
        mergeList(merged);
      }

      window.dispatchEvent(new Event('auth-change'));
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const message = err.response?.data?.message;
      setError(
        Array.isArray(message)
          ? message.join(', ')
          : message || err.message || 'Invalid email or password.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Sign In</h1>
      <p className="mt-1 text-sm text-slate-600">
        Log in to manage your reading list and book library spaces.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patron@library.com"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Don't have an account?{' '}
        <Link
          to="/register"
          className="font-medium text-indigo-600 hover:text-indigo-700"
        >
          Register here
        </Link>
      </p>
    </div>
  );
}