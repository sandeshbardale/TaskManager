import { useEffect, useState } from "react";
import { CheckSquare, LogOut, Menu, Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

function getInitialDarkMode() {
  if (typeof document === "undefined") return false;
  if (document.documentElement.classList.contains("dark")) return true;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
}

export function Header({ userEmail, onOpenMobileMenu, onLogout }) {
  const [isDark, setIsDark] = useState(getInitialDarkMode);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex items-center gap-2.5">
          {onOpenMobileMenu ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={onOpenMobileMenu}
              aria-label="Open task lists menu"
            >
              <Menu className="size-5" aria-hidden="true" />
            </Button>
          ) : null}
          <div className="flex items-center gap-2 font-semibold tracking-tight text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <CheckSquare className="size-4" aria-hidden="true" />
            </span>
            <span>Task Tracker</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            {isDark ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </Button>

          {userEmail ? (
            <span
              className="hidden max-w-[220px] truncate text-sm text-muted-foreground sm:inline"
              title={userEmail}
            >
              {userEmail}
            </span>
          ) : null}

          <Button type="button" variant="outline" size="sm" onClick={onLogout}>
            <LogOut className="size-4" aria-hidden="true" />
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
