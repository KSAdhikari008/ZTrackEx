import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"

import { FiSun, FiMoon, FiMonitor, FiCheck } from "react-icons/fi";
import { useEffect, useState } from "react";

const THEME_STORAGE_KEY = "theme";


export function ThemeDropdown() {

  const [theme, setTheme] = useState(() => {
    // Avoids accessing browser APIs during SSR(server-side rendering). Not required now.
    // if (typeof window === "undefined") return "light";
    let savedTheme;
    try {
      savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      savedTheme = undefined;
    }
    if (savedTheme){
      if(savedTheme === "light"){
        return {state: "light", value: "light"}
      }else if(savedTheme === "dark"){
        return {state: "dark", value: "dark"}
      }
    } 

    return window.matchMedia?.("(prefers-color-scheme: dark)").matches
      ? {state: "system", value: "dark"}
      : {state: "system", value: "light"};
  });

  // applies theme to the root and sets color-scheme for the borwser.
  useEffect(() => {
    const isDark = theme.value === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    
  }, [theme]);

  // applies listener for system theme changes. 
  useEffect(()=>{
  
    if(theme.state !== "system") return;
    
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const handleChange = (event) => {
      setTheme((currentTheme) => ({...currentTheme, value: event.matches ? "dark" : "light"}));
    };

    mediaQuery.addEventListener("change", handleChange);
    return ()=> mediaQuery.removeEventListener("change",handleChange);
    // cleans up the event listener when the component unmounts or when only theme.state changes.
  }, [theme.state]);

  function themeToggle(themePreference){
    setTheme({state: themePreference, value: themePreference});
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themePreference);
    } catch {
      // Theme still applies for the current session if storage is unavailable.
    }
  }

  function themeToggleSystem(){
    //Apply system theme before.
    const sysTheme = (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme({state: "system", value: sysTheme});    
    try{
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      // Theme still applies for the current session if storage is unavailable.
     }
  }

  return (
    <DropdownMenu>
  <DropdownMenuTrigger
    render={
      <button
        type="button"
        aria-label="Change theme"
        className=" theme-hover rounded-md p-2 transition-colors"
      >
        { theme.state === "light"
          ? <FiSun size={24} />
          : theme.state === "dark"
            ? <FiMoon size={24} />
            : <FiMonitor size={24} /> }
      </button>
    }
  />

  <DropdownMenuContent className="w-40 bg-bg-primary "  align="end">
    <DropdownMenuGroup>
      <DropdownMenuLabel>Appearance</DropdownMenuLabel>

      <DropdownMenuItem onClick={()=>themeToggle("light")}>
        <FiSun size={16} />
        Light {theme.state === "light" && <span className=" text-xs text-text-secondary"><FiCheck/></span>}
      </DropdownMenuItem>

      <DropdownMenuItem onClick={()=>themeToggle("dark")}>
        <FiMoon size={16} />
        Dark {theme.state === "dark" && <span className=" text-xs text-text-secondary"> <FiCheck/></span>}
      </DropdownMenuItem>

      <DropdownMenuItem onClick={themeToggleSystem}>
        <FiMonitor size={16} />
        System {theme.state === "system" && <span className=" text-xs text-text-secondary"> <FiCheck /></span>}
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>
  )
}
