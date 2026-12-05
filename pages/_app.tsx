import '../src/index.css';

import type { AppProps } from 'next/app';
import { Providers } from '../src/components/Providers';
import { useState, useEffect, useCallback } from 'react';
import { Navbar } from '../src/components/Navbar';
import Link from "next/link";
import { type GoogleUser } from '../src/components/GoogleAuth';
import { secureFetch } from '../src/utils/api';
import { useRouter } from 'next/router';

function MyApp({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState("c");
  const [completedPrograms, setCompletedPrograms] = useState<string[]>([]);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [user, setUser] = useState<GoogleUser | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) {
      setDarkMode(savedTheme === "dark");
    } else {
      setDarkMode(window.matchMedia("(prefers-color-scheme: dark)").matches);
    }

    const savedCompleted = localStorage.getItem("completedPrograms");
    if (savedCompleted) {
      setCompletedPrograms(JSON.parse(savedCompleted));
    }

    const checkAuth = async () => {
      try {
        const res = await secureFetch("/api/proxy/auth/me");
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
          if (data.user.completedPrograms?.length > 0) {
            setCompletedPrograms(data.user.completedPrograms);
            localStorage.setItem("completedPrograms", JSON.stringify(data.user.completedPrograms));
          }
        }
      } catch (error: any) {
        console.warn(`Auth check failed: ${error.message || "Network Error"}`);
      }
    };
    checkAuth();


  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const toggleTheme = () => setDarkMode(!darkMode);



  const toggleProgramComplete = async (id: string) => {
    const newCompleted = completedPrograms.includes(id)
      ? completedPrograms.filter((p) => p !== id)
      : [...completedPrograms, id];
    setCompletedPrograms(newCompleted);
    localStorage.setItem("completedPrograms", JSON.stringify(newCompleted));

    if (user) {
      try {
        await secureFetch(`/api/proxy/users/progress`, {
          method: "PUT",
          body: JSON.stringify({ completedPrograms: newCompleted }),
        });
      } catch (error) {
        console.error("Failed to sync progress:", error);
      }
    }
  };

  const handleProgramClick = useCallback((pid: string) => {
    const view = pid.toLowerCase().replace(/\s/g, "");
    router.push(`/program/${view}`);
  }, [router]);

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
        router.push("/admin");
      }
    } catch {
      // error
    }
  };


  return (
    <Providers>
      <div className="grid-paper min-h-screen bg-background text-foreground">
        <Navbar dark={darkMode} toggleTheme={toggleTheme}
          user={user}
          onLogin={setUser}
          onLogout={() => setUser(null)}
        />

        <main>
          <Component 
            {...pageProps} 
            user={user}
            onLogin={setUser}
            onLogout={() => setUser(null)}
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
              <Link href="/about">About</Link><a href="mailto:pranavarun19@gmail.com">Contact</a>
              <Link href="/terms">Terms</Link><Link href="/privacy">Privacy</Link><Link href="/cookies">Cookies</Link>
              <button onClick={() => setIsAdminModalOpen(true)}>Admin</button>
            </nav>
          </div>
        </footer>

        {isAdminModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
            style={{ background: 'rgba(0,0,0,0.8)' }}
            onClick={() => setIsAdminModalOpen(false)}
          >
            <div className="w-full max-w-sm rounded-md border bg-card p-6 shadow-sheet"
              onClick={e => e.stopPropagation()}
            >
              <h2 className="mb-5 font-display text-xl font-semibold">Admin access</h2>
              <form onSubmit={handleAdminLogin} className="space-y-4">
                <input
                  type="password"
                  value={adminPassword}
                  onChange={e => setAdminPassword(e.target.value)}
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
