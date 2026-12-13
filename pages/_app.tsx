import "../src/index.css";

import type { AppProps } from "next/app";
import { Providers } from "../src/components/Providers";
import { useState, useEffect, useCallback } from "react";
import { Navbar } from "../src/components/Navbar";
import Link from "next/link";
import { useLearnerProgress } from "../src/hooks/useLearnerProgress";
import { Toaster } from "sonner";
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
              {router.pathname !== "/admin" && (
                <Link href="/admin" prefetch={false}>Admin access</Link>
              )}
            </nav>
          </div>
        </footer>
      </div>
    </Providers>
  );
}

export default MyApp;
