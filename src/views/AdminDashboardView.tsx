import { useState, useEffect, useCallback } from "react";
import {
  BookOpen,
  LayoutDashboard,
  ArrowUpRight,
  LockKeyhole,
  FileText,
} from "lucide-react";
import {
  Root as Tabs,
  List as TabsList,
  Trigger as TabsTrigger,
  Content as TabsContent,
} from "@radix-ui/react-tabs";
import { toast } from "sonner";
import { LoadingState } from "../components/LoadingState";
import { Button } from "../components/Button";
import {
  Workspace,
  SectionHeading,
  StatBand,
} from "../components/workspace/Workspace";
import { ProgramCatalog } from "../components/workspace/ProgramCatalog";
import { PROGRAM_ROWS } from "../data/program-meta";
import { NOTES } from "../data/constants";
import {
  Users,
  AlertTriangle,
  Activity,
  Server,
  Trash2,
  LogOut,
  RefreshCw,
  CheckCircle,
  Clock,
  Bug,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { secureFetch } from "../utils/api";

const API = "/api/proxy";

interface Stats {
  totalUsers: number;
  totalIssues: number;
  openIssues: number;
  serverUptime: number;
  nodeVersion: string;
  environment: string;
  recentUsers: {
    _id: string;
    name: string;
    email: string;
    picture: string;
    createdAt: string;
  }[];
}

interface Issue {
  _id: string;
  type: "bug" | "suggestion";
  severity?: "minor" | "moderate" | "critical";
  title: string;
  description: string;
  name: string;
  email: string;
  createdAt: string;
}

interface User {
  _id: string;
  name: string;
  email: string;
  picture: string;
  role: string;
  completedPrograms: string[];
  createdAt: string;
}

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}h ${m}m ${s}s`;
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

const severityColor: Record<string, string> = {
  minor: "bg-blue-500/20 text-blue-300 border border-blue-500/30",
  moderate: "bg-yellow-500/20 text-yellow-300 border border-yellow-500/30",
  critical: "bg-red-500/20 text-red-300 border border-red-500/30",
};

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "catalog", label: "Programs", icon: BookOpen },
  { id: "users", label: "Learners", icon: Users },
  { id: "issues", label: "Issues", icon: Bug },
] as const;
type AdminTab = (typeof tabs)[number]["id"];

export function AdminDashboardView({
  openAdminLogin,
}: {
  openAdminLogin: () => void;
}) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [stats, setStats] = useState<Stats | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [issuesLoading, setIssuesLoading] = useState(false);
  const [usersLoading, setUsersLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [loadError, setLoadError] = useState("");
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch(API + "/admin/stats", { credentials: "include" });
      const data = res.ok ? await res.json() : null;
      setStats(data?.success ? data.data : null);
    } catch {
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);
  useEffect(() => {
    if (!stats || (tab !== "issues" && tab !== "users")) return;
    const controller = new AbortController();
    const isUsers = tab === "users";
    const setPending = isUsers ? setUsersLoading : setIssuesLoading;
    const url = isUsers
      ? API + "/admin/users?page=" + usersPage + "&limit=10"
      : API + "/issues";
    setPending(true);
    setLoadError("");
    async function loadRecords() {
      try {
        const response = await fetch(url, {
          credentials: "include",
          signal: controller.signal,
        });
        if (response.status === 401 || response.status === 403) {
          setStats(null);
          return;
        }
        const result = await response.json();
        if (!response.ok || !result.success) throw new Error("Unavailable");
        if (isUsers) {
          setUsers(result.data);
          setUsersTotalPages(result.pages);
        } else setIssues(result.data);
      } catch {
        if (!controller.signal.aborted)
          setLoadError(
            "Could not load these records. Reopen this tab to retry.",
          );
      } finally {
        if (!controller.signal.aborted) setPending(false);
      }
    }
    void loadRecords();
    return () => controller.abort();
  }, [stats, tab, usersPage]);

  const deleteIssue = async (id: string) => {
    if (!confirm("Delete this issue permanently?")) return;
    setDeletingId(id);
    try {
      const res = await secureFetch(`${API}/issues/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Delete failed");
      setIssues((prev) => prev.filter((issue) => issue._id !== id));
      toast.success("Issue deleted");
      void fetchStats();
    } catch {
      toast.error("Could not delete issue");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/proxy/admin/logout", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) throw new Error("Logout failed");
      setStats(null);
      setUsers([]);
      setIssues([]);
      setTab("overview");
    } catch {
      toast.error("Could not sign out of the admin session");
    }
  };
  const categories = [
    ...new Set(PROGRAM_ROWS.map((program) => program.category)),
  ];
  const levels = ["Easy", "Medium", "Hard"].map((name) => ({
    name,
    count: PROGRAM_ROWS.filter((program) => program.difficulty === name).length,
  }));
  return (
    <Workspace section="admin">
      <SectionHeading
        eyebrow="Administration / 02"
        title="The lab, at a glance."
        description="A clear view of your program library, learning resources and account connection."
        action={
          stats ? (
            <Button variant="outline" onClick={handleLogout}>
              <LogOut />
              Sign out of admin
            </Button>
          ) : (
            <Button variant="outline" onClick={openAdminLogin}>
              <LockKeyhole />
              Admin sign in
            </Button>
          )
        }
      />
      {loading ? (
        <LoadingState label="Checking admin session" />
      ) : (
        !stats && (
          <p className="mb-8 border-l-2 border-state-progress bg-card p-4 text-sm">
            Public catalog only. Sign in as an administrator to view learners,
            issues, and server statistics.
          </p>
        )
      )}
      <StatBand
        stats={[
          {
            label: "Lab programs",
            value: String(PROGRAM_ROWS.length),
            detail: "Interactive visualizers available",
            tone: "primary",
          },
          {
            label: "Concept groups",
            value: String(categories.length),
            detail: "From foundations to hashing",
          },
          {
            label: "Module notes",
            value: String(NOTES.length).padStart(2, "0"),
            detail: "PDF study resources",
            tone: "done",
          },
          {
            label: "Registered learners",
            value: stats ? String(stats.totalUsers) : "—",
            detail: stats ? "Registered accounts" : "Admin connection required",
          },
        ]}
      />
      <Tabs value={tab} onValueChange={(value) => setTab(value as AdminTab)}>
        <TabsList
          aria-label="Admin sections"
          className="mb-8 h-auto w-full justify-start rounded-none bg-transparent p-0 grid grid-cols-4 border-b sm:flex sm:gap-2"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <TabsTrigger asChild key={id} value={id}>
              <Button
                variant="ghost"
                onClick={() => setTab(id)}
                className={`h-auto flex-col rounded-none border-b-2 px-2 py-3 sm:flex-row sm:px-4 ${tab === id ? "border-primary text-primary" : "border-transparent text-muted-foreground"}`}
              >
                <Icon />
                {label}
              </Button>
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={tab}>
          {tab === "catalog" && <ProgramCatalog />}
          {!loading && !stats && (tab === "users" || tab === "issues") && (
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                <h2 className="font-display text-2xl font-semibold">
                  {tab === "users" ? "Learner directory" : "Issue reports"}
                </h2>
                <span className="font-mono text-xs text-muted-foreground">
                  Not connected
                </span>
              </div>
              <p className="py-8 text-muted-foreground">
                An authorized admin session is required to view these records.
              </p>
            </section>
          )}
          {tab === "overview" && (
            <>
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <section>
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold">
                      Curriculum distribution
                    </h2>
                    <span className="font-mono text-xs text-muted-foreground">
                      {PROGRAM_ROWS.length} programs
                    </span>
                  </div>
                  <div className="space-y-4">
                    {categories.map((name) => {
                      const count = PROGRAM_ROWS.filter(
                        (program) => program.category === name,
                      ).length;
                      return (
                        <div
                          key={name}
                          className="grid grid-cols-[7rem_minmax(0,1fr)_2rem] items-center gap-3"
                        >
                          <span className="text-sm">{name}</span>
                          <progress
                            aria-label={`${name} programs`}
                            value={count}
                            max={PROGRAM_ROWS.length}
                            className="workspace-progress h-3 w-full"
                          />
                          <span className="text-right font-mono text-xs text-muted-foreground">
                            {count}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-7 flex flex-wrap gap-3 border-t pt-5">
                    {levels.map((level) => (
                      <span
                        key={level.name}
                        className="inline-flex items-center gap-2 font-mono text-xs text-muted-foreground"
                      >
                        <span
                          className={`size-2 rounded-full ${level.name === "Easy" ? "bg-state-done" : level.name === "Hard" ? "bg-state-error" : "bg-state-progress"}`}
                        />
                        {level.name}
                        <strong className="text-foreground">
                          {level.count}
                        </strong>
                      </span>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => setTab("catalog")}
                    className="mt-6"
                  >
                    Review program catalog
                    <ArrowUpRight />
                  </Button>
                </section>
                <section className="min-w-0 border-t pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <h2 className="mb-5 font-display text-2xl font-semibold">
                    Connection status
                  </h2>
                  <dl className="divide-y border-y bg-background/70">
                    {[
                      {
                        name: "Program library",
                        status: "Available",
                        ok: true,
                      },
                      {
                        name: "Study resources",
                        status: "Available",
                        ok: true,
                      },
                      {
                        name: "Learner directory",
                        status: stats ? "Connected" : "Not connected",
                        ok: Boolean(stats),
                      },
                      {
                        name: "Issue reports",
                        status: stats ? "Connected" : "Not connected",
                        ok: Boolean(stats),
                      },
                      {
                        name: "Server statistics",
                        status: stats ? "Connected" : "Not connected",
                        ok: Boolean(stats),
                      },
                    ].map((item) => (
                      <div
                        key={item.name}
                        className="flex flex-wrap justify-between gap-2 px-4 py-4 text-sm"
                      >
                        <dt>{item.name}</dt>
                        <dd
                          className={`inline-flex items-center gap-2 font-mono text-[11px] ${item.ok ? "text-state-done" : "text-muted-foreground"}`}
                        >
                          <span
                            className={`size-1.5 rounded-full ${item.ok ? "bg-state-done" : "bg-state-idle"}`}
                          />
                          {item.status}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              </div>
              <section className="mt-12 border-t pt-8">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <h2 className="font-display text-2xl font-semibold">
                    Study resources
                  </h2>
                  <span className="font-mono text-xs text-muted-foreground">
                    BCS304 / PDF
                  </span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {NOTES.map((note, index) => (
                    <a
                      key={note.file}
                      className="flex items-center justify-between rounded-sm border bg-card px-4 py-5 hover:bg-muted [&_svg]:size-4"
                      href={`/notes/${note.file}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="flex items-center gap-3">
                        <FileText className="text-primary" />
                        <span className="text-left">
                          <span className="block font-mono text-[10px] text-muted-foreground">
                            0{index + 1}
                          </span>
                          <span className="block">{note.name}</span>
                        </span>
                      </span>
                      <ArrowUpRight className="text-muted-foreground" />
                    </a>
                  ))}
                </div>
              </section>
            </>
          )}
          {loadError && stats && (tab === "users" || tab === "issues") ? (
            <p role="alert">{loadError}</p>
          ) : (
            <div className="mt-8">
              {tab === "overview" && stats && (
                <div className="space-y-8">
                  {/* Stat Cards */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      {
                        label: "Total Users",
                        value: stats.totalUsers,
                        icon: Users,
                        color: "orange",
                        sub: "Registered accounts",
                      },
                      {
                        label: "Total Issues",
                        value: stats.totalIssues,
                        icon: AlertTriangle,
                        color: "amber",
                        sub: "All time",
                      },
                      {
                        label: "Open Issues",
                        value: stats.openIssues,
                        icon: Bug,
                        color: "red",
                        sub: "Pending review",
                      },
                      {
                        label: "Server Uptime",
                        value: formatUptime(stats.serverUptime),
                        icon: Activity,
                        color: "green",
                        sub: `${stats.environment} • ${stats.nodeVersion}`,
                      },
                    ].map(({ label, value, icon: Icon, color, sub }) => (
                      <div
                        key={label}
                        className="bg-card border border-border rounded-md p-5 hover:border-border transition-colors"
                      >
                        <div
                          className={`inline-flex p-2.5 rounded-xl mb-3 ${
                            color === "orange"
                              ? "bg-orange-500/10 text-primary"
                              : color === "amber"
                                ? "bg-amber-500/10 text-amber-400"
                                : color === "red"
                                  ? "bg-red-500/10 text-red-400"
                                  : "bg-green-500/10 text-green-400"
                          }`}
                        >
                          <Icon size={18} />
                        </div>
                        <div className="text-2xl font-bold text-foreground">
                          {value}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {label}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {sub}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Server Info */}
                  <div className="bg-card border border-border rounded-md p-6">
                    <div className="flex items-center gap-2 mb-4 text-foreground font-semibold">
                      <Server size={16} className="text-primary" />
                      Server Info
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                      {[
                        ["Environment", stats.environment],
                        ["Node.js", stats.nodeVersion],
                        ["Uptime", formatUptime(stats.serverUptime)],
                        ["API", "/api/proxy"],
                        ["Auth", "JWT httpOnly Cookie"],
                        ["DB", "MongoDB Atlas"],
                      ].map(([k, v]) => (
                        <div
                          key={k}
                          className="bg-muted rounded-xl p-3 border border-border"
                        >
                          <div className="text-muted-foreground text-xs mb-1">
                            {k}
                          </div>
                          <div className="text-foreground font-mono text-xs truncate">
                            {v}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Users */}
                  {stats.recentUsers.length > 0 && (
                    <div className="bg-card border border-border rounded-md p-6">
                      <div className="flex items-center gap-2 mb-4 text-foreground font-semibold">
                        <Clock size={16} className="text-primary" />
                        Recent Signups
                      </div>
                      <div className="space-y-3">
                        {stats.recentUsers.map((u) => (
                          <div
                            key={u._id}
                            className="flex items-center gap-3 p-3 bg-muted rounded-xl border border-border hover:bg-muted transition-colors"
                          >
                            <img
                              src={
                                u.picture ||
                                `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=f97316&color=fff&size=32`
                              }
                              alt={u.name}
                              className="w-8 h-8 rounded-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src =
                                  `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=f97316&color=fff&size=32`;
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <div className="text-sm text-foreground font-medium truncate">
                                {u.name}
                              </div>
                              <div className="text-xs text-muted-foreground truncate">
                                {u.email}
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground whitespace-nowrap">
                              {timeAgo(u.createdAt)}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Refresh */}
                  <button
                    onClick={() => {
                      setLoading(true);
                      fetchStats();
                    }}
                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <RefreshCw size={14} /> Refresh Stats
                  </button>
                </div>
              )}

              {/* ── Issues Tab ── */}
              {tab === "issues" && stats && (
                <div className="space-y-4">
                  {issuesLoading ? (
                    <div className="text-center py-20 text-muted-foreground">
                      <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      Loading issues…
                    </div>
                  ) : issues.length === 0 ? (
                    <div className="text-center py-20">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3 opacity-60" />
                      <p className="text-muted-foreground font-medium">
                        No issues reported
                      </p>
                    </div>
                  ) : (
                    issues.map((issue) => (
                      <div
                        key={issue._id}
                        className="bg-card border border-border rounded-md p-5 hover:border-border transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div
                              className={`mt-0.5 p-1.5 rounded-lg ${issue.type === "bug" ? "bg-red-500/10 text-red-400" : "bg-blue-500/10 text-blue-400"}`}
                            >
                              {issue.type === "bug" ? (
                                <Bug size={14} />
                              ) : (
                                <Lightbulb size={14} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="text-foreground font-semibold text-sm">
                                  {issue.title}
                                </h3>
                                {issue.severity && (
                                  <span
                                    className={`text-xs px-2 py-0.5 rounded-full ${severityColor[issue.severity]}`}
                                  >
                                    {issue.severity}
                                  </span>
                                )}
                                <span
                                  className={`text-xs px-2 py-0.5 rounded-full capitalize ${issue.type === "bug" ? "bg-red-500/10 text-red-400" : "bg-blue-500/10 text-blue-400"}`}
                                >
                                  {issue.type}
                                </span>
                              </div>
                              <p className="text-muted-foreground text-sm mt-1 line-clamp-2">
                                {issue.description}
                              </p>
                              <div className="flex flex-wrap break-all items-center gap-3 mt-2 text-xs text-muted-foreground">
                                <span>{issue.name}</span>
                                <span>•</span>
                                <span>{issue.email}</span>
                                <span>•</span>
                                <span>{timeAgo(issue.createdAt)}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => deleteIssue(issue._id)}
                            disabled={deletingId === issue._id}
                            className="flex-shrink-0 p-2 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-all"
                            title="Delete issue"
                          >
                            {deletingId === issue._id ? (
                              <div className="w-4 h-4 border border-red-400 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Trash2 size={15} />
                            )}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* ── Users Tab ── */}
              {tab === "users" && stats && (
                <div className="space-y-4">
                  {usersLoading ? (
                    <div className="text-center py-20 text-muted-foreground">
                      <div className="w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                      Loading users…
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto rounded-md border border-border">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-card border-b border-border">
                              <th className="text-left px-5 py-4 text-muted-foreground font-medium">
                                User
                              </th>
                              <th className="text-left px-5 py-4 text-muted-foreground font-medium">
                                Role
                              </th>
                              <th className="text-left px-5 py-4 text-muted-foreground font-medium hidden md:table-cell">
                                Programs
                              </th>
                              <th className="text-left px-5 py-4 text-muted-foreground font-medium hidden md:table-cell">
                                Joined
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-800/70">
                            {users.map((user, i) => (
                              <tr
                                key={user._id}
                                className={`${i % 2 === 0 ? "bg-card" : "bg-muted"} hover:bg-muted transition-colors`}
                              >
                                <td className="px-5 py-4">
                                  <div className="flex items-center gap-3">
                                    <img
                                      src={
                                        user.picture ||
                                        `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=f97316&color=fff&size=32`
                                      }
                                      alt={user.name}
                                      className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                                      onError={(e) => {
                                        (e.target as HTMLImageElement).src =
                                          `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=f97316&color=fff&size=32`;
                                      }}
                                    />
                                    <div>
                                      <div className="text-foreground font-medium">
                                        {user.name}
                                      </div>
                                      <div className="text-xs text-muted-foreground">
                                        {user.email}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-5 py-4">
                                  <span
                                    className={`text-xs px-2.5 py-1 rounded-full capitalize ${user.role === "admin" ? "bg-orange-500/20 text-orange-300 border border-orange-500/30" : "bg-muted text-muted-foreground"}`}
                                  >
                                    {user.role}
                                  </span>
                                </td>
                                <td className="px-5 py-4 hidden md:table-cell">
                                  <span className="text-muted-foreground">
                                    {user.completedPrograms?.length ?? 0}
                                  </span>
                                </td>
                                <td className="px-5 py-4 text-muted-foreground hidden md:table-cell">
                                  {timeAgo(user.createdAt)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Pagination */}
                      {usersTotalPages > 1 && (
                        <div className="flex items-center justify-center gap-3 pt-2">
                          <button
                            onClick={() =>
                              setUsersPage((p) => Math.max(1, p - 1))
                            }
                            aria-label="Previous learners"
                            disabled={usersPage === 1}
                            className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted disabled:opacity-30 transition-all"
                          >
                            <ChevronLeft size={16} />
                          </button>
                          <span className="text-sm text-muted-foreground">
                            Page {usersPage} of {usersTotalPages}
                          </span>
                          <button
                            onClick={() =>
                              setUsersPage((p) =>
                                Math.min(usersTotalPages, p + 1),
                              )
                            }
                            aria-label="Next learners"
                            disabled={usersPage === usersTotalPages}
                            className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted disabled:opacity-30 transition-all"
                          >
                            <ChevronRight size={16} />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </Workspace>
  );
}
