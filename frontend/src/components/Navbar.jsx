import { useEffect, useRef, useState } from "react";
import { useAuth } from "../hooks/authHook";
import { logout } from "../services/authService";
import { CgProfile } from "react-icons/cg";
import { ThemeDropdown } from "./ThemeDropdown";
import { Link } from "react-router";


function Navbar() {
 
  const {user, setUser} = useAuth(); 
  const [isHidden, setIsHidden] = useState(false);
  const isHiddenRef = useRef(false);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    let lastScrollY = window.scrollY;
    let accumulatedScroll = 0;
    let scrollDirection = 0;

    function setHidden(hidden) {
      if (isHiddenRef.current !== hidden) {
        isHiddenRef.current = hidden;
        setIsHidden(hidden);
      }
    }

    function handleScroll() {
      const currentScrollY = window.scrollY;

      if (!mobileQuery.matches) {
        setHidden(false);
        lastScrollY = currentScrollY;
        accumulatedScroll = 0;
        scrollDirection = 0;
        return;
      }

      if (currentScrollY < 10) {
        setHidden(false);
        lastScrollY = currentScrollY;
        accumulatedScroll = 0;
        scrollDirection = 0;
        return;
      }

      const delta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;
      const direction = Math.sign(delta);

      if (direction === 0) return;
      if (direction !== scrollDirection) {
        accumulatedScroll = 0;
        scrollDirection = direction;
      }

      accumulatedScroll += Math.abs(delta);
      if (accumulatedScroll >= 8) {
        setHidden(direction > 0);
        accumulatedScroll = 0;
      }
    }

    function handleBreakpointChange() {
      setHidden(false);
      lastScrollY = window.scrollY;
      accumulatedScroll = 0;
      scrollDirection = 0;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    mobileQuery.addEventListener("change", handleBreakpointChange);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      mobileQuery.removeEventListener("change", handleBreakpointChange);
    };
  }, []);

   async function handleLogout() {
    try {
      await logout();
      setUser({ status: "unauthenticated" });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }
 
  return (
    <nav className={`sticky top-0 z-20 bg-nav-background shadow-cards flex justify-between items-center px-5 py-2 transition-transform duration-200 ease-out md:fixed md:left-0 md:top-0 md:h-dvh md:w-1/6 md:min-w-57 md:items-start md:transform-none ${isHidden ? "-translate-y-full" : "translate-y-0"}`}>
        <div className="left-section">
            <p className=" text-sm text-zinc-800 dark:text-text-muted ">Good Morning</p>
            <h2 className=" text-md font-semibold " >
              <Link to="/" >
                {user.username}
              </Link>
            </h2>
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
            {/* <button
              type="button"
              onClick={themeToggle}
              className="theme-hover transition-colors text-2xl"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              aria-pressed={theme === "dark"}
              title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            >
              {theme === "dark" ? <CgSun /> : <CgMoon />}
            </button> */}
            <ThemeDropdown/>
        </div>
    </nav>
  );
}

export default Navbar;