//Acts as the parent container holding the shared filter state (selectedGenre, searchQuery, and sortBy) 
// and passes those values down into SearchBar and BookGrid.
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axios';
import SearchBar from '../components/SearchBar';
import BookGrid from '../components/BookGrid';

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('');

  useEffect(() => {
    async function loadGenres() {
      try {
        const res = await api.get('/genres');
        setGenres(Array.isArray(res.data) ? res.data : res.data?.data || []);
      } catch {
        // Genre filter safely stays with "All Genres" if request fails
      }
    }
    loadGenres();
  }, []);

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Browse Books</h1>
        <p className="mt-1 text-sm text-slate-600">
          Search our collection by title, author, or filter by genre.
        </p>
      </div>

      {/* Controls Bar: Search, Genre Filter, and Sort */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar onSearch={handleSearch} />

        <select
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
          aria-label="Filter by genre"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          <option value="">All Genres</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          aria-label="Sort books"
          className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        >
          <option value="">Sort: Default</option>
          <option value="title">Title (A–Z)</option>
          <option value="author">Author (A–Z)</option>
        </select>
      </div>

      <BookGrid
        genreId={selectedGenre}
        search={searchQuery}
        sortBy={sortBy}
      />
    </div>
  );
}