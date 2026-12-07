"use client";

import React from "react";
import Link from "next/link";
import {
  FolderKanban,
  CheckCircle2,
  ListTodo,
  CalendarClock,
  Plus,
  GitBranch,
  Code2,
  ArrowUpRight,
  Copy,
  Play,
  TerminalSquare,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useWorkspace } from "@/context/WorkspaceContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { formatRelativeDate, formatShortDate } from "@/lib/utils";

const WEEKLY_PRODUCTIVITY = [
  { day: "Mon", tasks: 5, hours: 6.5 },
  { day: "Tue", tasks: 7, hours: 7.2 },
  { day: "Wed", tasks: 4, hours: 5.8 },
  { day: "Thu", tasks: 8, hours: 8.1 },
  { day: "Fri", tasks: 6, hours: 6.9 },
  { day: "Sat", tasks: 3, hours: 3.4 },
  { day: "Sun", tasks: 2, hours: 2.0 },
];

export default function DashboardPage() {
  const { projects, snippets, workflows } = useWorkspace();
  const { toast } = useToast();

  const activeProjects = projects.filter(
    (p) => p.status === "Active" || p.status === "In Review"
  );
  const completedProjects = projects.filter((p) => p.status === "Completed");
  const pendingTasks = projects.flatMap((p) =>
    p.tasks
      .filter((t) => t.status !== "Done")
      .map((t) => ({ ...t, projectId: p.id, projectName: p.name }))
  );

  const upcomingDeadlines = [...projects]
    .filter((p) => p.status !== "Completed")
    .sort((a, b) => new Date(a.deadline).getTime() - new Date(b.deadline).getTime())
    .slice(0, 4);

  const recentActivity = projects
    .flatMap((p) =>
      p.activity.map((a) => ({ ...a, projectName: p.name, projectId: p.id }))
    )
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);

  const recentSnippets = [...snippets]
    .sort((a, b) => new Date(b.lastUsed).getTime() - new Date(a.lastUsed).getTime())
    .slice(0, 3);

  const recentWorkflows = [...workflows]
    .filter((w) => w.lastExecuted)
    .sort(
      (a, b) =>
        new Date(b.lastExecuted || 0).getTime() -
        new Date(a.lastExecuted || 0).getTime()
    )
    .slice(0, 3);

  const statusBadge = (status: string) => {
    switch (status) {
      case "Active":
        return "brand";
      case "In Review":
        return "warning";
      case "Completed":
        return "success";
      default:
        return "neutral";
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome + Quick Actions */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Welcome back, Romee
          </h1>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            You have {activeProjects.length} active client projects and{" "}
            {pendingTasks.length} open tasks across your workspace.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/projects?new=1">
            <Button size="sm" variant="primary" icon={<Plus className="h-3.5 w-3.5" />}>
              New Project
            </Button>
          </Link>
          <Link href="/workflows">
            <Button size="sm" variant="outline" icon={<GitBranch className="h-3.5 w-3.5" />}>
              Workflows
            </Button>
          </Link>
          <Link href="/code-library?new=1">
            <Button size="sm" variant="outline" icon={<Code2 className="h-3.5 w-3.5" />}>
              Save Snippet
            </Button>
          </Link>
          <Link href="/assistant">
            <Button size="sm" variant="outline" icon={<TerminalSquare className="h-3.5 w-3.5" />}>
              Assistant
            </Button>
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: "Active Projects",
            value: activeProjects.length,
            sub: `${projects.length} total in workspace`,
            icon: FolderKanban,
            href: "/projects",
          },
          {
            label: "Projects Completed",
            value: completedProjects.length,
            sub: "100% on-time delivery",
            icon: CheckCircle2,
            href: "/projects",
          },
          {
            label: "Pending Tasks",
            value: pendingTasks.length,
            sub: `${pendingTasks.filter((t) => t.priority === "High").length} high priority`,
            icon: ListTodo,
            href: "/projects",
          },
          {
            label: "Next Deadline",
            value: upcomingDeadlines[0]
              ? formatShortDate(upcomingDeadlines[0].deadline)
              : "None",
            sub: upcomingDeadlines[0]?.name || "All caught up",
            icon: CalendarClock,
            href: upcomingDeadlines[0] ? `/projects/${upcomingDeadlines[0].id}` : "/projects",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-purple)] transition-colors"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  {stat.label}
                </span>
                <Icon className="h-4 w-4 text-[var(--brand-muted)]" />
              </div>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)] truncate">
                {stat.sub}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Main 2-column grid: Active Projects + Productivity Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Active Projects Table/List */}
        <section className="xl:col-span-2 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-neutral)] px-4 py-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Active Client Projects
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Current progress and upcoming milestones
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--brand-accent-text)] hover:underline"
            >
              View all
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--border-neutral)]">
            {activeProjects.map((proj) => (
              <Link
                key={proj.id}
                href={`/projects/${proj.id}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3.5 hover:bg-[var(--bg-tinted)] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[14px] font-medium text-[var(--text-primary)] truncate">
                      {proj.name}
                    </span>
                    <Badge variant={statusBadge(proj.status)} dot>
                      {proj.status}
                    </Badge>
                    <Badge variant="neutral">{proj.platform}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] truncate">
                    {proj.clientName} · Due {formatShortDate(proj.deadline)} ·{" "}
                    {proj.techStack.slice(0, 3).join(", ")}
                  </p>
                </div>

                <div className="flex items-center gap-3 sm:w-44 shrink-0">
                  <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#32174D] dark:bg-[#8E6BB8]"
                      style={{ width: `${proj.progress}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-[var(--text-secondary)] w-9 text-right">
                    {proj.progress}%
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Productivity Overview Chart */}
        <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] flex flex-col">
          <div className="flex items-center justify-between border-b border-[var(--border-neutral)] px-4 py-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Productivity Overview
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Tasks completed this week (35 total)
              </p>
            </div>
            <Link
              href="/analytics"
              className="text-xs font-medium text-[var(--brand-accent-text)] hover:underline"
            >
              Details
            </Link>
          </div>
          <div className="p-4 flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={WEEKLY_PRODUCTIVITY} margin={{ top: 8, right: 4, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-neutral)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--bg-surface)",
                    borderColor: "var(--border-neutral)",
                    borderRadius: "6px",
                    fontSize: "12px",
                    color: "var(--text-primary)",
                  }}
                />
                <Bar dataKey="tasks" name="Tasks" fill="#4A2B68" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Bottom 3-column grid: Activity, Snippets, Workflows */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Project Activity */}
        <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-neutral)] px-4 py-3">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Recent Activity
            </h2>
            <Link
              href="/projects"
              className="text-xs font-medium text-[var(--brand-accent-text)] hover:underline"
            >
              Projects
            </Link>
          </div>
          <ul className="divide-y divide-[var(--border-neutral)]">
            {recentActivity.map((act) => (
              <li key={act.id} className="px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                    {act.action}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                    {formatRelativeDate(act.timestamp)}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)] truncate">
                  {act.projectName} · {act.detail}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Recently Used Code Snippets */}
        <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-neutral)] px-4 py-3">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Recent Code Snippets
            </h2>
            <Link
              href="/code-library"
              className="text-xs font-medium text-[var(--brand-accent-text)] hover:underline"
            >
              Library
            </Link>
          </div>
          <ul className="divide-y divide-[var(--border-neutral)]">
            {recentSnippets.map((snip) => (
              <li
                key={snip.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <Link
                  href={`/code-library?id=${snip.id}`}
                  className="min-w-0 flex-1 group"
                >
                  <p className="text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--brand-accent-text)] truncate">
                    {snip.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {snip.language} · {snip.category}
                  </p>
                </Link>
                <button
                  type="button"
                  aria-label={`Copy ${snip.title}`}
                  onClick={() => {
                    navigator.clipboard?.writeText(snip.code);
                    toast({ title: "Copied to clipboard", description: snip.title });
                  }}
                  className="rounded-md border border-[var(--border-neutral)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-tinted)] hover:text-[var(--brand-accent-text)] cursor-pointer shrink-0"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        {/* Recently Executed Workflows */}
        <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--border-neutral)] px-4 py-3">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Recent Workflows
            </h2>
            <Link
              href="/workflows"
              className="text-xs font-medium text-[var(--brand-accent-text)] hover:underline"
            >
              Builder
            </Link>
          </div>
          <ul className="divide-y divide-[var(--border-neutral)]">
            {recentWorkflows.map((wf) => (
              <li
                key={wf.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <Link href={`/workflows?id=${wf.id}`} className="min-w-0 flex-1 group">
                  <p className="text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--brand-accent-text)] truncate">
                    {wf.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                    {wf.nodes.length} steps · {wf.executionCount} runs ·{" "}
                    {wf.lastExecuted ? formatRelativeDate(wf.lastExecuted) : "Never"}
                  </p>
                </Link>
                <Link
                  href={`/workflows?id=${wf.id}`}
                  aria-label={`Open ${wf.name}`}
                  className="rounded-md border border-[var(--border-neutral)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-tinted)] hover:text-[var(--brand-accent-text)] shrink-0"
                >
                  <Play className="h-3.5 w-3.5" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
