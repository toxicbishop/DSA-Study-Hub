import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { GoogleUser } from "../components/GoogleAuth";
import { secureFetch } from "../utils/api";

function readPrograms(value: unknown): string[] {
  return Array.isArray(value)
    ? [...new Set(value.filter((id): id is string => typeof id === "string"))]
    : [];
}

function storePrograms(ids: string[]) {
  try {
    localStorage.setItem("completedPrograms", JSON.stringify(ids));
    return true;
  } catch {
    return false;
  }
}

export function useLearnerProgress() {
  const [user, setUser] = useState<GoogleUser | null>(null);
  const [completedPrograms, setCompleted] = useState<string[]>([]);
  const [progressReady, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setStatus] = useState("Loading progress…");
  const session = useRef(0);
  const pending = useRef(false);

  function applyAccount(account: GoogleUser | null) {
    session.current++;
    setUser(account);
    const ids = readPrograms(account?.completedPrograms);
    if (ids.length) {
      setCompleted(ids);
      storePrograms(ids);
      setStatus("Loaded from your account");
    } else {
      setStatus("Browser progress");
    }
    setReady(true);
  }

  useEffect(() => {
    const version = session.current;
    try {
      setCompleted(
        readPrograms(
          JSON.parse(localStorage.getItem("completedPrograms") ?? "[]"),
        ),
      );
    } catch {
      setCompleted([]);
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    async function load() {
      let account = null;
      try {
        const response = await secureFetch("/api/proxy/auth/me", {
          signal: controller.signal,
        });
        if (response.ok) {
          const data = await response.json();
          if (data.success) account = data.user ?? null;
        }
      } catch {
        // Use browser progress when the account service is offline.
      } finally {
        clearTimeout(timeout);
        if (session.current === version) applyAccount(account);
      }
    }
    void load();
    return () => {
      session.current++;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  async function toggleProgramComplete(id: string) {
    if (!progressReady || pending.current) return;
    const version = session.current;
    const done = !completedPrograms.includes(id);
    const next = done
      ? [...completedPrograms, id]
      : completedPrograms.filter((value) => value !== id);
    pending.current = true;
    setSaving(true);
    setCompleted(next);
    const stored = storePrograms(next);
    let synced = false;
    try {
      if (user) {
        const res = await secureFetch("/api/proxy/users/progress", {
          method: "PUT",
          body: JSON.stringify({ completedPrograms: next }),
        });
        synced = res.ok && (await res.json()).success === true;
      }
    } catch {
      synced = false;
    } finally {
      pending.current = false;
      setSaving(false);
    }
    if (version !== session.current) return;
    const title = done ? "Program completed" : "Program marked incomplete";
    if (synced) {
      setStatus("Synced to your account");
      toast.success(title, { description: "Progress synced to your account." });
    } else if (stored) {
      setStatus("Saved in this browser");
      const description = user
        ? "Saved in this browser. Account sync failed."
        : "Saved in this browser.";
      toast.success(title, { description });
    } else {
      setStatus("This session only");
      toast.error("Progress could not be saved", {
        description: "Changes are available for this visit only.",
      });
    }
  }

  return {
    user,
    setUser,
    applyAccount,
    completedPrograms,
    progressReady,
    saving,
    saveStatus,
    toggleProgramComplete,
  };
}
