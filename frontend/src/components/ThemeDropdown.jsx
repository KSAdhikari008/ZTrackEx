import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"

import { Sun, Moon, Monitor } from "lucide-react";

export function ThemeDropdown() {
  return (
    <DropdownMenu>
  <DropdownMenuTrigger
    render={
      <button
        type="button"
        aria-label="Change theme"
        className="rounded-md p-2 hover:bg-bg-secondary transition-colors"
      >
        <Sun size={18} />
      </button>
    }
  />

  <DropdownMenuContent className="w-40" align="end">
    <DropdownMenuGroup>
      <DropdownMenuLabel>Appearance</DropdownMenuLabel>

      <DropdownMenuItem>
        <Sun size={16} />
        Light
      </DropdownMenuItem>

      <DropdownMenuItem>
        <Moon size={16} />
        Dark
      </DropdownMenuItem>

      <DropdownMenuItem>
        <Monitor size={16} />
        System
      </DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>
  )
}
