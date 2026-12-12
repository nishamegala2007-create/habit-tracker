import { useState, useEffect } from "react";

// Works like useState, but the value is saved in localStorage
// and restored when the page loads again.
export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved !== null ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // storage can be full or blocked; the app still works in memory
    }
  }, [key, value]);

  return [value, setValue];
}
