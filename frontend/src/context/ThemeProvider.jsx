import { useEffect, useState } from "react";
import { ThemeContext } from "./themeContext";
const THEME_STORAGE_KEY = "theme";

function getInitialTheme() {
  let savedTheme;
  try {
    savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    savedTheme = undefined;
  }

  if (savedTheme === "light" || savedTheme === "dark") {
    return { state: savedTheme, value: savedTheme };
  }

  const sysTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  return { state: "system", value: sysTheme };
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  // applies theme to the doc and sets the color-scheme.
  useEffect(() => {
    const isDark = theme.value === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  }, [theme]);

  // applies listener for system theme changes only when user has selected system theme state.
  useEffect(() => {
    if (theme.state !== "system") return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = (event) => {
      setTheme((currentTheme) => {
        if (currentTheme.state !== "system") return currentTheme;
        return { ...currentTheme, value: event.matches ? "dark" : "light" };
      });
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [theme.state]);

  function setThemePreference(preference) {
    if (preference === "system") {
      const sysTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      setTheme({ state: "system", value: sysTheme });
      try {
        window.localStorage.removeItem(THEME_STORAGE_KEY);
      } catch {
        // Theme still applies for the current session if storage is unavailable.
      }
      return;
    }

    setTheme({ state: preference, value: preference });
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, preference);
    } catch {
      // Theme still applies for the current session if storage is unavailable.
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setThemePreference }}>
      {children}
    </ThemeContext.Provider>
  );
}
