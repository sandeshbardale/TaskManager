import { Header } from "@/components/layout/Header";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";

export function AppLayout({ sidebar, mobileMenuOpen, onMobileMenuOpenChange, children }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header
        userEmail={user?.email}
        onOpenMobileMenu={() => onMobileMenuOpenChange(true)}
        onLogout={logout}
      />

      <div className="mx-auto flex w-full max-w-6xl flex-1 gap-6 px-4 py-6 md:px-6">
        <aside
          className="hidden w-68 shrink-0 md:block"
          aria-label="Task lists sidebar"
        >
          <div className="sticky top-20 rounded-xl border border-border bg-card p-3">
            {sidebar}
          </div>
        </aside>

        <Sheet open={mobileMenuOpen} onOpenChange={onMobileMenuOpenChange}>
          <SheetContent side="left" className="w-72 p-0">
            <SheetHeader className="border-b border-border px-4 py-3 text-left">
              <SheetTitle>Task Lists</SheetTitle>
              <SheetDescription className="sr-only">
                Select or manage your task lists
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-3">{sidebar}</div>
          </SheetContent>
        </Sheet>

        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
