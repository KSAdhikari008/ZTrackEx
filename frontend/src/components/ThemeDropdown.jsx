import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"

import { Sun, Moon, Monitor } from "lucide-react";
import { useEffect, useState } from "react";

const THEME_STORAGE_KEY = "theme";


export function ThemeDropdown() {

  const [theme, setTheme] = useState(() => {
    // Avoids accessing browser APIs during SSR(server-side rendering). Not required now.
    // if (typeof window === "undefined") return "light";=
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

  useEffect(() => {
    const isDark = theme.value === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.documentElement.style.colorScheme = isDark ? "dark" : "light";
    
  }, [theme]);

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

    document.documentElement.classList.toggle("dark", sysTheme === "dark");
    document.documentElement.style.colorScheme = sysTheme;
    
    window.localStorage.removeItem(THEME_STORAGE_KEY);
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
        <Sun size={24} />
      </button>
    }
  />

  <DropdownMenuContent className="w-40 bg-bg-primary" align="end">
    <DropdownMenuGroup>
      <DropdownMenuLabel>Appearance</DropdownMenuLabel>

      <DropdownMenuItem onClick={()=>themeToggle("light")}>
        <Sun size={16} />
        Light {theme.state === "light" && <span className=" text-xs text-text-secondary"> (active)</span>}
      </DropdownMenuItem>

      <DropdownMenuItem onClick={()=>themeToggle("dark")}>
        <Moon size={16} />
        Dark {theme.state === "dark" && <span className=" text-xs text-text-secondary"> (active)</span>}
      </DropdownMenuItem>

      <DropdownMenuItem onClick={themeToggleSystem}>
        <Monitor size={16} />
        System {theme.state === "system" && <span className=" text-xs text-text-secondary"> (active)</span>}
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>
  )
}
