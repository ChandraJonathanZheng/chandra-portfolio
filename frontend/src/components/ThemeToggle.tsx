import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const [dark, toggle] = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn("grid size-11 place-items-center rounded-full transition focus-visible:outline-2", className)}
    >
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" fill="currentColor" />}
    </button>
  );
}
