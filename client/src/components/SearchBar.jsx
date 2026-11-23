/*Without debouncing, typing a 10-letter title fires 10 separate API requests. 
Using setTimeout with a cleanup function waits 400ms after the user stops typing before calling onSearch.
*/

import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch }) {
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(inputValue.trim());
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue, onSearch]);

  return (
    <div className="relative flex-1">
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search by book title or author..."
        aria-label="Search books"
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 pr-10 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
      />
      {inputValue && (
        <button
          type="button"
          onClick={() => setInputValue('')}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
        >
          ✕
        </button>
      )}
    </div>
  );
}