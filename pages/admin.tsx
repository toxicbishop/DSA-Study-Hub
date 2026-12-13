import type { GetServerSideProps } from "next";
import { useRouter } from "next/router";
import { useCallback, useRef, useState, type FormEvent } from "react";
import { LockKeyhole } from "lucide-react";
import { Button } from "../src/components/Button";
import { SEO } from "../src/components/SEO";
import {
  AdminDashboardView,
  type Stats,
} from "../src/views/AdminDashboardView";

type AdminProps = { stats: Stats | null; unavailable: boolean };

export const getServerSideProps: GetServerSideProps<AdminProps> = async ({
  req,
  res,
}) => {
  res.setHeader("Cache-Control", "private, no-store");
  const session = req.cookies.admin_session;
  const signedOut = { props: { stats: null, unavailable: false } };
  if (!session) return signedOut;

  // The backend verifies the admin JWT. Only send it the admin cookie.
  try {
    const base = process.env.API_URL?.replace(/\/+$/, "");
    if (!base) throw new Error("Missing API_URL");
    const response = await fetch(`${base}/api/admin/stats`, {
      headers: { Cookie: `admin_session=${encodeURIComponent(session)}` },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (response.status === 401 || response.status === 403) return signedOut;
    if (!response.ok) throw new Error("Stats unavailable");
    const result = await response.json();
    if (result.success !== true || !Array.isArray(result.data?.recentUsers)) {
      throw new Error("Invalid stats");
    }
    return { props: { stats: result.data, unavailable: false } };
  } catch {
    return { props: { stats: null, unavailable: true } };
  }
};

export default function AdminPage({ stats, unavailable }: AdminProps) {
  const router = useRouter();
  const [locked, setLocked] = useState(false);
  const lock = useCallback(() => setLocked(true), []);
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);
  const [error, setError] = useState("");
  const authorized = stats && !locked;

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;
    const form = event.currentTarget;
    const password = new FormData(form).get("password");
    if (!password) return;
    inFlight.current = true;
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/proxy/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password }),
      });
      if (response.status === 429) {
        setError("Too many attempts. Please wait 15 minutes before trying again.");
        return;
      }
      if (response.status === 401) {
        setError("Admin sign-in failed. Check your password and try again.");
        return;
      }
      if (!response.ok || !(await response.json()).success) {
        setError("Could not verify admin access. Please try again.");
        return;
      }
      form.reset();
      if (await router.replace("/admin")) setLocked(false);
    } catch {
      setError("Could not reach the admin service. Please try again.");
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <>
      <SEO
        title={authorized ? "Admin dashboard" : "Admin access"}
        description="DSA Study Hub administration"
        noindex
      />
      {authorized ? (
        <AdminDashboardView stats={stats} onSessionEnd={lock} />
      ) : (
        <section className="mx-auto flex min-h-[65vh] max-w-md items-center px-4 py-12">
          <div className="w-full space-y-5 rounded-md border bg-card p-6 shadow-sheet">
            <LockKeyhole className="size-6 text-primary" aria-hidden="true" />
            <h1 className="font-display text-2xl font-semibold">
              {unavailable ? "Unable to verify admin access" : "Admin sign in"}
            </h1>
            {unavailable ? (
              <Button onClick={() => router.replace("/admin")}>Try again</Button>
            ) : (
              <form className="space-y-4" onSubmit={signIn} aria-busy={pending} method="post">
                <label className="block text-sm">
                  Admin password
                  <input
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    required
                    disabled={pending}
                    className="mt-2 w-full rounded-sm border bg-background px-3 py-2"
                  />
                </label>
                {error && <p role="alert" className="text-sm text-state-error">{error}</p>}
                <Button className="w-full" type="submit" disabled={pending}>
                  {pending ? "Signing in…" : "Authenticate"}
                </Button>
              </form>
            )}
          </div>
        </section>
      )}
    </>
  );
}
