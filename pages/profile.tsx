import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Download,
  CircleUserRound,
  Check,
  HardDrive,
  Trophy,
} from "lucide-react";
import {
  Root as Tabs,
  List as TabsList,
  Trigger as TabsTrigger,
  Content as TabsContent,
} from "@radix-ui/react-tabs";
import { toast } from "sonner";
import { Button } from "../src/components/Button";
import { LoadingState } from "../src/components/LoadingState";
import { SEO } from "../src/components/SEO";
import { ProfileView } from "../src/views/ProfileView";
import type { GoogleUser } from "../src/components/GoogleAuth";
import {
  Workspace,
  SectionHeading,
  StatBand,
} from "../src/components/workspace/Workspace";
import { ProgramCatalog } from "../src/components/workspace/ProgramCatalog";
import {
  summarizeProgress,
  downloadCsv,
  progressCsv,
} from "../src/data/learner-progress";
import { PROGRAM_ROWS } from "../src/data/program-meta";

interface Props {
  user: GoogleUser | null;
  onLogin: (user: GoogleUser) => void;
  completedPrograms: string[];
  progressReady: boolean;
  saveStatus: string;
  saving: boolean;
}

export default function Profile({
  user,
  onLogin,
  completedPrograms: completed,
  progressReady: ready,
  saveStatus,
  saving,
}: Props) {
  const progress = summarizeProgress(completed);
  const [tab, setTab] = useState<"progress" | "account">("progress");
  return (
    <>
      <SEO
        title="Learner profile"
        description="Review your DSA lab progress and manage your account."
        noindex
      />
      <Workspace section="profile">
        <SectionHeading
          eyebrow="Learner workspace / 01"
          title="Your learning, mapped."
          description="One program at a time. See what you’ve completed and pick up where you left off."
          action={
            <Button
              variant="outline"
              disabled={!ready}
              onClick={() => {
                try {
                  downloadCsv(progressCsv(completed), "dsa-study-progress.csv");
                  toast.success("Progress export downloaded");
                } catch {
                  toast.error("Could not download progress. Please try again.");
                }
              }}
            >
              <Download />
              Export progress
            </Button>
          }
        />
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-y bg-card/80 px-4 py-5 sm:px-6">
          <div className="flex items-center gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-md border bg-accent text-primary">
              <CircleUserRound className="size-7" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold">
                {user?.name || "Your study profile"}
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                BCS304 · Data Structures Laboratory
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-sm border bg-background px-3 py-2 font-mono text-xs text-muted-foreground">
            <HardDrive className="size-3.5" />
            {saving ? "Saving…" : saveStatus}
          </span>
        </div>
        {ready ? (
          <StatBand
            stats={[
              {
                label: "Completed",
                value: String(progress.done.length).padStart(2, "0"),
                detail: `of ${PROGRAM_ROWS.length} lab programs`,
                tone: "done",
              },
              {
                label: "Overall progress",
                value: `${progress.percent}%`,
                detail: "Your completion checklist",
                tone: "primary",
              },
              {
                label: "Still to explore",
                value: String(progress.remaining.length).padStart(2, "0"),
                detail: "New concepts ahead",
                tone: "progress",
              },
              {
                label: "Categories finished",
                value: `${progress.categories.filter((category) => category.done === category.total).length}/${progress.categories.length}`,
                detail: "Complete every program in a group",
              },
            ]}
          />
        ) : (
          <LoadingState label="Loading your progress" />
        )}
        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as "progress" | "account")}
        >
          <TabsList
            aria-label="Profile sections"
            className="mb-8 h-auto w-full justify-start rounded-none bg-transparent p-0 flex flex-wrap gap-2 border-b"
          >
            {(["progress", "account"] as const).map((value) => (
              <TabsTrigger asChild key={value} value={value}>
                <Button
                  variant="ghost"
                  className={`rounded-none border-b-2 px-4 pb-4 pt-3 capitalize ${tab === value ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
                  onClick={() => setTab(value)}
                >
                  {value === "progress"
                    ? "Learning progress"
                    : "Account details"}
                </Button>
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value={tab}>
            {tab === "account" ? (
              <ProfileView user={user} onUpdate={onLogin} />
            ) : !ready ? (
              <LoadingState label="Loading your checklist" />
            ) : (
              <>
                <div className="mb-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
                  <section
                    aria-label="Progress by category"
                    className="min-w-0"
                  >
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <h2 className="font-display text-2xl font-semibold">
                        Concept coverage
                      </h2>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        DONE / TOTAL
                      </span>
                    </div>
                    <div className="space-y-5">
                      {progress.categories.map((category) => (
                        <div key={category.name}>
                          <div className="mb-2 flex justify-between gap-3 text-sm">
                            <span>{category.name}</span>
                            <span className="font-mono text-xs text-muted-foreground">
                              {category.done} / {category.total}
                            </span>
                          </div>
                          <progress
                            aria-label={`${category.name} progress`}
                            value={category.done}
                            max={category.total}
                            className="workspace-progress h-2 w-full"
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                  <section className="flex min-w-0 flex-col justify-between border-l-2 border-primary bg-accent/40 p-6 sm:p-8">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono text-xs uppercase tracking-widest text-primary">
                          {progress.next ? "Up next" : "Lab complete"}
                        </p>
                        <h2 className="mt-3 font-display text-2xl font-semibold">
                          {progress.next?.title ?? "Every program. Well done."}
                        </h2>
                      </div>
                      <div className="relative hidden size-20 shrink-0 sm:block">
                        <svg
                          viewBox="0 0 80 80"
                          role="img"
                          aria-label={`${progress.percent}% complete`}
                          className="size-20 -rotate-90"
                        >
                          <circle
                            cx="40"
                            cy="40"
                            r="33"
                            fill="none"
                            stroke="var(--border)"
                            strokeWidth="5"
                          />
                          <circle
                            cx="40"
                            cy="40"
                            r="33"
                            fill="none"
                            stroke="var(--primary)"
                            strokeWidth="5"
                            strokeLinecap="round"
                            pathLength="100"
                            strokeDasharray={`${progress.percent} 100`}
                          />
                        </svg>
                        <span className="absolute inset-0 grid place-items-center font-mono text-sm">
                          {progress.percent}%
                        </span>
                      </div>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                      {progress.next
                        ? `${progress.next.code} · ${progress.next.category} · ${progress.next.difficulty} · ${progress.next.time}`
                        : "All thirteen lab programs are marked complete. Revisit a visualizer to keep the concepts fresh."}
                    </p>
                    <div className="mt-6">
                      {progress.next ? (
                        <Link
                          className="btn-primary"
                          href={`/program/${progress.next.id}`}
                        >
                          Continue learning
                          <ArrowRight />
                        </Link>
                      ) : (
                        <Link className="btn-secondary" href="/#programs">
                          <Trophy />
                          Revisit programs
                        </Link>
                      )}
                    </div>
                    <p className="mt-6 flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="size-4 text-state-done" />
                      {saving ? "Saving…" : saveStatus}
                    </p>
                  </section>
                </div>
                <ProgramCatalog completed={completed} learner />
                <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                  The checklist tracks your completion marks. Quiz scores and
                  time spent are separate.
                </p>
              </>
            )}
          </TabsContent>
        </Tabs>
      </Workspace>
    </>
  );
}
