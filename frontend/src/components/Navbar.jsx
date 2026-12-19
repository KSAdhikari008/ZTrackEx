import { useAuth } from "../hooks/authHook";
import { logout } from "../services/authService";
import { CgProfile } from "react-icons/cg";
import { ThemeDropdown } from "./ThemeDropdown";
import { Link } from "react-router";


function Navbar() {
 
  const {user, setUser} = useAuth(); 

   async function handleLogout() {
    try {
      await logout();
      setUser({ status: "unauthenticated" });
    } catch (err) {
      console.error("Logout failed:", err);
    }
  }
 
  return (
    <nav className=" rounded bg-bg-secondary shadow-cards flex justify-between items-center px-5 py-2 md:flex-1 md:items-start ">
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