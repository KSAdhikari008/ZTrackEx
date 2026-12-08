import { useAuth } from "../hooks/authHook";
import { logout } from "../services/authService";
import { CgMoon, CgProfile, CgSun } from "react-icons/cg";
import { useEffect, useState } from "react";
// import { ThemeDropdown } from "./ThemeDropdown";

const THEME_STORAGE_KEY = "theme";

function Navbar() {
 
  const {user, setUser} = useAuth(); 
  const [theme, setTheme] = useState(() => {

    // Avoids accessing browser APIs during SSR(server-side rendering). Not required now.
    // if (typeof window === "undefined") return "light";

    let savedTheme;
    try {
      savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      savedTheme = undefined;
    }
    if (savedTheme === "light" || savedTheme === "dark") return savedTheme;

    return window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Theme still applies for the current session if storage is unavailable.
    }
  }, [theme]);

  function themeToggle(){
    setTheme((currentTheme) => currentTheme === "dark" ? "light" : "dark");
  }

   async function handleLogout() {
    try {
      await logout();
      setUser({ status: "unauthenticated" });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }
 
  return (
    <nav className=" rounded bg-bg-secondary flex justify-between items-center px-5 py-2 md:flex-1 md:items-start ">
        <div className="left-section">
            <p className=" text-sm text-text-secondary">Good Morning</p>
            <h2 className=" text-md " >{user.username}</h2>
        </div>
        <div className="right-section flex gap-4 items-center">
            <button onClick={handleLogout} className=" theme-hover ">Logout</button>
            {/* <Link to="/login " className=" nav-link ">Login</Link> */}
            <button
              type="button"
              className=" theme-hover transition-colors text-3xl md:text-4xl text-accent "
              aria-label="Profile"
            >
              <CgProfile />
            </button>
            <button
              type="button"
              onClick={themeToggle}
              className="theme-hover transition-colors text-2xl"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              aria-pressed={theme === "dark"}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? <CgSun /> : <CgMoon />}
            </button>
        </div>
        {/* <ThemeDropdown/> */}
    </nav>
  );
}

export default Navbar;