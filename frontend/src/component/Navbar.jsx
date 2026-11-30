import { useAuth } from "../hooks/authHook";
// import { Link } from "react-router";
import { logout } from "../services/authService";
import { CgProfile } from "react-icons/cg";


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
    <nav className=" rounded bg-zinc-900 flex justify-between items-center px-5 py-2 md:flex-1 md:items-start ">
        <div className="left-section">
            <p className=" text-sm text-zinc-200">Good Morning</p>
            <h2 className=" text-md " >{user.username}</h2>
        </div>
        <div className="right-section flex gap-4 items-center">
            <button onClick={handleLogout} className=" theme-hover ">Logout</button>
            {/* <Link to="/login " className=" nav-link ">Login</Link> */}
            <button className=" theme-hover transition-colors text-3xl md:text-4xl"><CgProfile/></button>
        </div>
    </nav>
  );
}

export default Navbar;