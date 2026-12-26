"use client";

import { createContext, useContext, useState } from "react";

const ThemeContext = createContext(null);

// Wrap a page in this to give it dark and light mode. The page reads the
// "jongbets-theme" cookie and passes it as initialTheme, so the right colors
// show from the first paint. The colors are in app/globals.css.
export function ThemeProvider({ initialTheme, className, children }) {
  const [theme, setTheme] = useState(initialTheme === "light" ? "light" : "dark");

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    rememberTheme(nextTheme);
  }

  return (
    <ThemeContext value={{ theme, toggleTheme }}>
      <div data-theme={theme} className={className}>
        {children}
      </div>
    </ThemeContext>
  );
}

export function ThemeToggle({ className }) {
  const { theme, toggleTheme } = useContext(ThemeContext);
  const isDark = theme === "dark";

  return (
    <button type="button" onClick={toggleTheme} className={className}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="size-4 shrink-0"
      >
        {isDark ? (
          <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5" />
        ) : (
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
        )}
      </svg>
      {isDark ? "Light mode" : "Dark mode"}
    </button>
  );
}

function rememberTheme(theme) {
  const oneYear = 60 * 60 * 24 * 365;
  document.cookie = `jongbets-theme=${theme}; path=/; max-age=${oneYear}; samesite=lax`;
}
