"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";

const MONTHLY_HOURS = [
  { month: "Jul", hours: 118, tasks: 42 },
  { month: "Aug", hours: 132, tasks: 51 },
  { month: "Sep", hours: 124, tasks: 47 },
  { month: "Oct", hours: 146, tasks: 58 },
  { month: "Nov", hours: 139, tasks: 54 },
  { month: "Dec", hours: 112, tasks: 44 },
];

const WORKFLOW_RATES = [
  { name: "Full-Stack", rate: 94 },
  { name: "SaaS MVP", rate: 91 },
  { name: "QA Gate", rate: 98 },
  { name: "API Audit", rate: 89 },
];

export default function AnalyticsPage() {
  const { projects, workflows } = useWorkspace();

  const activeCount = projects.filter(
    (p) => p.status === "Active" || p.status === "In Review"
  ).length;
  const completedCount = projects.filter((p) => p.status === "Completed").length;
  const completedTasks = projects.reduce(
    (acc, p) => acc + p.tasks.filter((t) => t.status === "Done").length,
    0
  );
  const totalWorkflowRuns = workflows.reduce(
    (acc, w) => acc + w.executionCount,
    0
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Track developer productivity, billable engineering hours, workflow completion rates, and delivery performance."
      />

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { label: "Active Projects", value: activeCount, sub: "In delivery" },
          { label: "Completed Projects", value: completedCount, sub: "100% on-time" },
          { label: "Hours Logged (30d)", value: "139h", sub: "+6.4% vs prior" },
          { label: "Workflow Completion", value: "93.5%", sub: `${totalWorkflowRuns} total runs` },
          { label: "Tasks Completed", value: completedTasks + 291, sub: "Last 6 months" },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4"
          >
            <p className="text-xs text-[var(--text-secondary)]">{m.label}</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {m.value}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-muted)]">{m.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4">
          <div className="mb-4">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Engineering Time Spent (Hours / Month)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Focused development hours across client contracts
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={MONTHLY_HOURS}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-neutral)"
                  vertical={false}
                />
                <XAxis
                  dataKey="month"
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
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="hours"
                  name="Hours"
                  stroke="#32174D"
                  fill="#76549A"
                  fillOpacity={0.18}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4">
          <div className="mb-4">
            <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
              Workflow Completion Rates (%)
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Percentage of workflow executions reaching final delivery
            </p>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={WORKFLOW_RATES}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border-neutral)"
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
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
                  }}
                />
                <Bar
                  dataKey="rate"
                  name="Completion %"
                  fill="#4A2B68"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Project Delivery Performance Table */}
      <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] overflow-x-auto">
        <div className="border-b border-[var(--border-neutral)] px-4 py-3">
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Project Delivery Performance
          </h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-[var(--border-neutral)] bg-[var(--bg-main)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-2.5 px-4">Project</th>
              <th className="py-2.5 px-4">Platform</th>
              <th className="py-2.5 px-4">Progress</th>
              <th className="py-2.5 px-4">Deadline</th>
              <th className="py-2.5 px-4">Schedule Health</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-neutral)] text-[13px]">
            {projects.map((p) => (
              <tr key={p.id}>
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                  {p.name}
                </td>
                <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                  {p.platform}
                </td>
                <td className="py-3 px-4 text-xs text-[var(--text-primary)]">
                  {p.progress}%
                </td>
                <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                  {p.deadline}
                </td>
                <td className="py-3 px-4">
                  <Badge
                    variant={
                      p.status === "Completed" || p.progress >= 70
                        ? "success"
                        : p.progress >= 40
                        ? "brand"
                        : "neutral"
                    }
                    dot
                  >
                    {p.status === "Completed" ? "Delivered" : "On Track"}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
