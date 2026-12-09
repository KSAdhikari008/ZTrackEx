import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"

import { FiSun, FiMoon, FiMonitor, FiCheck } from "react-icons/fi";
import { useTheme } from "../hooks/themeHook";


export function ThemeDropdown() {
  const { theme, setThemePreference } = useTheme();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Change theme"
            className=" theme-hover rounded-md p-2 transition-colors"
          >
            {theme.state === "light"
              ? <FiSun size={24} />
              : theme.state === "dark"
               ? <FiMoon size={24} />
               : <FiMonitor size={24} />
            }
          </button>
        }
      />

      <DropdownMenuContent className="w-40 bg-bg-primary " align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Appearance</DropdownMenuLabel>

          <DropdownMenuItem onClick={() => setThemePreference("light")}>
            <FiSun size={16} />
            Light{" "}
            {theme.state === "light" && (
              <span className=" text-xs text-text-secondary">
                <FiCheck />
              </span>
            )}
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setThemePreference("dark")}>
            <FiMoon size={16} />
            Dark{" "}
            {theme.state === "dark" && (
              <span className=" text-xs text-text-secondary">
                <FiCheck />
              </span>
            )}
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => setThemePreference("system")}>
            <FiMonitor size={16} />
            System{" "}
            {theme.state === "system" && (
              <span className=" text-xs text-text-secondary">
                <FiCheck />
              </span>
            )}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
