import Link from "next/link";
import { BookOpen, CircleUserRound, Shield } from "lucide-react";
import type { ReactNode } from "react";

export function Workspace({
  children,
  section,
}: {
  children: ReactNode;
  section: "profile" | "admin";
}) {
  return (
    <div className="min-h-dvh grid-paper">
      <div className="border-b bg-card/80">
        <nav
          aria-label="Workspace"
          className="mx-auto flex max-w-7xl flex-wrap gap-1 px-1 sm:px-6"
        >
          <Link
            href="/#programs"
            className="inline-flex items-center gap-2 border-b-2 border-transparent px-2 py-3 text-sm text-muted-foreground hover:text-foreground"
          >
            <BookOpen className="size-4" />
            Programs
          </Link>
          <Link
            href="/profile"
            aria-current={section === "profile" ? "page" : undefined}
            className={`inline-flex items-center gap-2 border-b-2 px-2 py-3 text-sm ${section === "profile" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            <CircleUserRound className="size-4" />
            Profile
          </Link>
          <Link
            href="/admin"
            aria-current={section === "admin" ? "page" : undefined}
            className={`inline-flex items-center gap-2 border-b-2 px-2 py-3 text-sm ${section === "admin" ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >
            <Shield className="size-4" />
            Admin
          </Link>
        </nav>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
        {children}
      </div>
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-5 animate-rise">
      <div className="min-w-0">
        <p className="font-mono text-xs uppercase tracking-widest text-primary">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-display text-4xl font-semibold sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}

export function StatBand({
  stats,
}: {
  stats: {
    label: string;
    value: string;
    detail: string;
    tone?: "primary" | "done" | "progress";
  }[];
}) {
  return (
    <dl className="mb-8 grid grid-cols-2 border-y bg-background/80 md:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="min-w-0 border-b p-4 odd:border-r md:border-b-0 md:border-r md:last:border-r-0 sm:p-6"
        >
          <dt className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            {stat.label}
          </dt>
          <dd
            className={`mt-2 font-display text-3xl font-semibold ${stat.tone === "done" ? "text-state-done" : stat.tone === "progress" ? "text-state-progress" : stat.tone === "primary" ? "text-primary" : "text-foreground"}`}
          >
            {stat.value}
          </dd>
          <p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p>
        </div>
      ))}
    </dl>
  );
}
