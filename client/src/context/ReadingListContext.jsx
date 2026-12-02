import { createContext, useContext, useEffect, useReducer } from 'react';

const STORAGE_KEY = 'library_reading_list';

const ReadingListContext = createContext(null);

function loadInitialItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK': {
      const book = action.payload;
      if (!book || book.id === undefined) return state;
      const exists = state.some((item) => item.id === book.id);
      if (exists) return state;
      return [...state, book];
    }

    case 'REMOVE_BOOK': {
      const bookId = action.payload;
      return state.filter((item) => item.id !== bookId);
    }

    case 'CLEAR_LIST': {
      return [];
    }

    case 'MERGE_LIST': {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const mergedMap = new Map();
      for (const item of state) {
        if (item && item.id !== undefined) mergedMap.set(item.id, item);
      }
      for (const item of incoming) {
        if (item && item.id !== undefined) mergedMap.set(item.id, item);
      }
      return Array.from(mergedMap.values());
    }

    default:
      return state;
  }
}

export function ReadingListProvider({ children }) {
  const [items, dispatch] = useReducer(
    readingListReducer,
    undefined,
    loadInitialItems,
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [items]);

  const addBook = (book) => dispatch({ type: 'ADD_BOOK', payload: book });
  const removeBook = (bookId) =>
    dispatch({ type: 'REMOVE_BOOK', payload: bookId });
  const clearList = () => dispatch({ type: 'CLEAR_LIST' });
  const mergeList = (books) => dispatch({ type: 'MERGE_LIST', payload: books });

  const isInReadingList = (bookId) =>
    items.some((item) => item.id === bookId);

  return (
    <ReadingListContext.Provider
      value={{
        items,
        count: items.length,
        dispatch,
        addBook,
        removeBook,
        clearList,
        mergeList,
        isInReadingList,
      }}
    >
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}