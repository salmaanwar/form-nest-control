import { useState, type ReactNode } from "react";
import { AppHeader } from "@/components/shell/AppHeader";
import { AppSidebar } from "@/components/shell/AppSidebar";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

/** App frame for every page: sidebar (a drawer on small screens), header, page, footer. */
export function AppShell({ children }: { children: ReactNode }) {
  const [pinned, setPinned] = useState(true);
  const [drawer, setDrawer] = useState(false);

  function toggleMenu() {
    if (window.matchMedia("(min-width: 1024px)").matches) setPinned((v) => !v);
    else setDrawer(true);
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {pinned && (
        <aside className="sticky top-0 hidden h-screen shrink-0 lg:block">
          <AppSidebar />
        </aside>
      )}
      <Sheet open={drawer} onOpenChange={setDrawer}>
        <SheetContent
          side="left"
          hideClose
          aria-describedby={undefined}
          className="w-[270px] border-0 p-0 sm:max-w-[270px]"
        >
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <AppSidebar onNavigate={() => setDrawer(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <AppHeader onMenu={toggleMenu} />
        <main className="flex-1 px-6 pb-8">{children}</main>
        <footer className="bg-card py-5 text-center text-xs text-subtitle">© 2026 NERA</footer>
      </div>
    </div>
  );
}
