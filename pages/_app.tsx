import "../src/index.css";

import type { AppProps } from "next/app";
import { Providers } from "../src/components/Providers";
import { useState, useEffect, useCallback } from "react";
import { Navbar } from "../src/components/Navbar";
import Link from "next/link";
import { useLearnerProgress } from "../src/hooks/useLearnerProgress";
import { Toaster, toast } from "sonner";
import { useRouter } from "next/router";

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("c");
  const {
    user,
    setUser,
    applyAccount,
    completedPrograms,
    progressReady,
    saving,
    saveStatus,
    toggleProgramComplete,
  } = useLearnerProgress();
  const [adminSession, setAdminSession] = useState(0);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [themeReady, setThemeReady] = useState(false);

  useEffect(() => {
    const systemDark = window.matchMedia(
      "(prefers-color-scheme: dark)",
    ).matches;
    try {
      const theme = localStorage.getItem("theme");
      setDarkMode(theme ? theme === "dark" : systemDark);
    } catch {
      setDarkMode(systemDark);
    }
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem("theme", darkMode ? "dark" : "light");
    } catch {
      // The theme still applies for this visit.
    }
  }, [darkMode, themeReady]);

  const toggleTheme = () => setDarkMode(!darkMode);

  const handleProgramClick = useCallback(
    (pid: string) => {
      const view = pid.toLowerCase().replace(/\s/g, "");
      router.push(`/program/${view}`);
    },
    [router],
  );

  const navigateTo = (view: string) => {
    if (view.startsWith("program")) {
      router.push(`/program/${view}`);
    } else if (view === "home") {
      router.push("/");
    } else {
      router.push(`/${view}`);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/proxy/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password: adminPassword }),
      });
      const data = await res.json();
      if (data.success) {
        setIsAdminModalOpen(false);
        setAdminPassword("");
        setAdminSession((value) => value + 1);
        if (router.pathname !== "/admin") router.push("/admin");
      } else {
        toast.error("Admin sign-in failed");
      }
    } catch {
      toast.error("Could not reach the admin service");
    }
  };

  return (
    <Providers>
      <div className="grid-paper min-h-screen bg-background text-foreground">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Toaster theme={darkMode ? "dark" : "light"} position="bottom-right" />
        <Navbar
          dark={darkMode}
          toggleTheme={toggleTheme}
          user={user}
          onLogin={applyAccount}
          onLogout={() => applyAccount(null)}
        />

        <main id="main-content" tabIndex={-1}>
          <Component
            {...pageProps}
            user={user}
            onLogin={setUser}
            onLogout={() => applyAccount(null)}
            progressReady={progressReady}
            saving={saving}
            saveStatus={saveStatus}
            adminSession={adminSession}
            openAdminLogin={() => setIsAdminModalOpen(true)}
            completedPrograms={completedPrograms}
            toggleProgramComplete={toggleProgramComplete}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
            darkMode={darkMode}
            isNotesOpen={isNotesOpen}
            setIsNotesOpen={setIsNotesOpen}
            handleProgramClick={handleProgramClick}
            navigateTo={navigateTo}
          />
        </main>

        <footer className="border-t bg-background">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-6 font-mono text-xs text-muted-foreground sm:px-6">
            <span>DSA Study Hub · BCS304</span>
            <nav aria-label="Footer" className="flex flex-wrap gap-4">
              <Link href="/about">About</Link>
              <a href="mailto:pranavarun19@gmail.com">Contact</a>
              <Link href="/terms">Terms</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/cookies">Cookies</Link>
              <button onClick={() => setIsAdminModalOpen(true)}>Admin</button>
            </nav>
          </div>
        </footer>

        {isAdminModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ background: "rgba(0,0,0,0.8)" }}
            onClick={() => setIsAdminModalOpen(false)}
          >
            <div
              className="w-full max-w-sm rounded-md border bg-card p-6 shadow-sheet"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="mb-5 font-display text-xl font-semibold">
                Admin access
              </h2>
              <form
                onKeyDown={(e) => {
                  if (e.key === "Escape") setIsAdminModalOpen(false);
                }}
                onSubmit={handleAdminLogin}
                className="space-y-4"
              >
                <input
                  type="password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  autoFocus
                  aria-label="Admin password"
                  placeholder="Enter admin password"
                  className="w-full rounded-sm border bg-background px-3 py-2"
                />
                <button
                  type="submit"
                  className="btn-cyber w-full justify-center"
                >
                  Authenticate
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </Providers>
  );
}

export default MyApp;
