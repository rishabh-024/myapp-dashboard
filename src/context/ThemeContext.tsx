import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

type Theme = "dark" | "light";

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (t: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * ThemeProvider:
 * - Reads localStorage -> system preference fallback
 * - Applies `dark` class on <html> when theme === 'dark' (for Tailwind dark: utilities)
 * - Also sets `data-theme` attribute for libraries which may check it (recharts observer, etc.)
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, _setTheme] = useState<Theme>(() => {
    try {
      const stored = localStorage.getItem("theme");
      if (stored === "dark" || stored === "light") return stored;
      if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
      }
    } catch (e) {
      // ignore access errors (SSR safety)
    }
    return "light";
  });

  useEffect(() => {
    const root = window?.document?.documentElement;
    if (!root) return;

    // 1) Toggle Tailwind dark class
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }

    // 2) Also set a data attribute (useful for libs that check data-theme)
    root.setAttribute("data-theme", theme);

    // 3) Persist
    try {
      localStorage.setItem("theme", theme);
    } catch (e) {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    _setTheme((p) => (p === "dark" ? "light" : "dark"));
  };

  const setTheme = (t: Theme) => _setTheme(t);

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === "dark", toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}