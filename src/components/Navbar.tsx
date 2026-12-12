import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useRef } from "react";
import { Menu, Sun, Moon, CircleUserRound, Shield } from "lucide-react";
import { GoogleAuth, type GoogleUser } from "./GoogleAuth";

const tools = [
  ["Learner profile", "/profile"], ["Admin dashboard", "/admin"],
  ["Topic roadmap", "/#roadmap"], ["Pathfinding", "/visualizer"], ["Sorting", "/sorting"],
  ["Trees & graphs", "/tree-graph"], ["Knapsack", "/knapsack"], ["System design", "/system-design"],
  ["About", "/about"], ["Report an issue", "/report"],
];

interface Props {
  dark: boolean;
  toggleTheme: () => void;
  user: GoogleUser | null;
  onLogin: (user: GoogleUser) => void;
  onLogout: () => void;
}

export function Navbar({ dark, toggleTheme, user, onLogin, onLogout }: Props) {
  const menu = useRef<HTMLDetailsElement>(null);
  const router = useRouter();
  useEffect(() => {
    const close = () => menu.current?.removeAttribute("open");
    const outside = (e: PointerEvent) => {
      if (!menu.current?.contains(e.target as Node)) close();
    };
    close();
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [router.asPath]);
  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2 font-display font-semibold sm:text-lg">
          <span className="grid size-8 shrink-0 place-items-center rounded-sm bg-primary font-mono text-sm text-primary-foreground">{"{}"}</span>
          <span className="truncate">DSA Study Hub</span>
        </Link>
        <nav aria-label="Main navigation" className="flex shrink-0 items-center gap-1 text-sm">
          <Link href="/#programs" className="hidden rounded-sm px-3 py-2 hover:bg-muted sm:block">Programs</Link>
          <Link href="/#notes" className="hidden rounded-sm px-3 py-2 hover:bg-muted sm:block">Notes</Link>
          <Link href="/profile" title="Learner profile" aria-label="Learner profile" className="hidden size-11 place-items-center rounded-sm hover:bg-muted sm:grid"><CircleUserRound size={18} /></Link>
          <Link href="/admin" title="Admin dashboard" aria-label="Admin dashboard" className="hidden size-11 place-items-center rounded-sm hover:bg-muted sm:grid"><Shield size={18} /></Link>
          <details ref={menu} className="relative" onKeyDown={e => {
            if (e.key === "Escape") {
              menu.current?.removeAttribute("open");
              menu.current?.querySelector("summary")?.focus();
            }
          }}>
            <summary aria-label="Study navigation" className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-sm border px-2 hover:bg-muted"><Menu size={16} /><span className="hidden sm:inline">Explore</span></summary>
            <div className="absolute right-0 top-full mt-2 grid max-h-[75dvh] w-44 overflow-auto rounded-md border bg-card p-1 shadow-sheet">
              {[[ "Programs", "/#programs" ], ["Module notes", "/#notes"], ...tools].map(([label, href]) => (
                <Link key={href} href={href} onClick={() => menu.current?.removeAttribute("open")} className="rounded-sm px-3 py-2 hover:bg-muted">{label}</Link>
              ))}
            </div>
          </details>
          <button type="button" onClick={toggleTheme} aria-label={dark ? "Switch to day mode" : "Switch to night mode"} className="grid size-11 place-items-center rounded-sm border hover:bg-muted">{dark ? <Sun size={16} /> : <Moon size={16} />}</button>
          <GoogleAuth user={user} onLogin={onLogin} onLogout={onLogout} />
        </nav>
      </div>
    </header>
  );
}
