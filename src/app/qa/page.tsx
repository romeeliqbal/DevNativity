"use client";

import React, { useState } from "react";
import { Play, Plus, Copy, CheckCircle2, XCircle, Bug } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { BugReport, TestCase } from "@/types/devflow";
import { formatRelativeDate } from "@/lib/utils";

export default function QAPage() {
  const {
    testCases,
    bugs,
    playwrightScripts,
    projects,
    addTestCase,
    runTestCase,
    addBug,
    updateBugStatus,
  } = useWorkspace();
  const { toast } = useToast();

  const [tab, setTab] = useState("cases");
  const [tcModal, setTcModal] = useState(false);
  const [bugModal, setBugModal] = useState(false);

  const [tcTitle, setTcTitle] = useState("");
  const [tcProject, setTcProject] = useState(projects[0]?.id || "");
  const [tcSuite, setTcSuite] = useState<TestCase["suite"]>("Regression");

  const [bugTitle, setBugTitle] = useState("");
  const [bugProject, setBugProject] = useState(projects[0]?.id || "");
  const [bugSeverity, setBugSeverity] = useState<BugReport["severity"]>("Medium");
  const [bugRepro, setBugRepro] = useState("");

  const passedCount = testCases.filter((t) => t.status === "Passed").length;
  const failedCount = testCases.filter((t) => t.status === "Failed").length;

  const handleAddTc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tcTitle.trim()) return;
    const p = projects.find((item) => item.id === tcProject);
    addTestCase({
      title: tcTitle.trim(),
      projectId: p?.id || "proj-1",
      projectName: p?.name || "Workspace",
      suite: tcSuite,
      status: "Pending",
      lastRun: new Date().toISOString(),
      duration: "—",
      assignee: "Romee",
    });
    setTcTitle("");
    setTcModal(false);
    toast({ title: "Test case added" });
  };

  const handleAddBug = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bugTitle.trim()) return;
    const p = projects.find((item) => item.id === bugProject);
    addBug({
      title: bugTitle.trim(),
      projectId: p?.id || "proj-1",
      projectName: p?.name || "Workspace",
      severity: bugSeverity,
      status: "Open",
      reproSteps: bugRepro.trim() || "Steps pending.",
    });
    setBugTitle("");
    setBugRepro("");
    setBugModal(false);
    toast({ title: "Bug report logged" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="QA & Testing"
        description="Manage test cases, regression suites, bug reports, and saved Playwright scripts."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={<Bug className="h-3.5 w-3.5" />}
              onClick={() => setBugModal(true)}
            >
              Log Bug
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => setTcModal(true)}
            >
              New Test Case
            </Button>
          </>
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Total Test Cases</p>
          <p className="mt-1 text-xl font-semibold text-[var(--text-primary)]">
            {testCases.length}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Passing</p>
          <p className="mt-1 text-xl font-semibold text-[var(--status-success)]">
            {passedCount}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Failing</p>
          <p className="mt-1 text-xl font-semibold text-[var(--status-error)]">
            {failedCount}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3.5">
          <p className="text-xs text-[var(--text-secondary)]">Open Bugs</p>
          <p className="mt-1 text-xl font-semibold text-[var(--status-warning)]">
            {bugs.filter((b) => b.status !== "Resolved").length}
          </p>
        </div>
      </div>

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: "cases", label: "Test Cases", count: testCases.length },
          { id: "bugs", label: "Bug Tracking", count: bugs.length },
          { id: "playwright", label: "Playwright Scripts", count: playwrightScripts.length },
          { id: "reports", label: "Regression Checklist" },
        ]}
      />

      {tab === "cases" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[var(--border-neutral)] bg-[var(--bg-main)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <th className="py-2.5 px-4">Test Case</th>
                <th className="py-2.5 px-4">Project</th>
                <th className="py-2.5 px-4">Suite</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Duration</th>
                <th className="py-2.5 px-4">Last Run</th>
                <th className="py-2.5 px-4 text-right">Execute</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-neutral)] text-[13px]">
              {testCases.map((tc) => (
                <tr key={tc.id} className="hover:bg-[var(--bg-tinted)]">
                  <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                    {tc.title}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                    {tc.projectName}
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant="neutral">{tc.suite}</Badge>
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={
                        tc.status === "Passed"
                          ? "success"
                          : tc.status === "Failed"
                          ? "error"
                          : tc.status === "Running"
                          ? "brand"
                          : "neutral"
                      }
                      dot
                    >
                      {tc.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)]">
                    {tc.duration}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-muted)]">
                    {formatRelativeDate(tc.lastRun)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={tc.status === "Running"}
                      icon={<Play className="h-3 w-3" />}
                      onClick={() => runTestCase(tc.id)}
                    >
                      Run
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "bugs" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)]">
          {bugs.map((bug) => (
            <div
              key={bug.id}
              className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium text-[var(--text-primary)]">
                    {bug.title}
                  </span>
                  <Badge
                    variant={
                      bug.severity === "Critical" || bug.severity === "High"
                        ? "error"
                        : "warning"
                    }
                  >
                    {bug.severity}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  {bug.projectName} · {bug.reproSteps}
                </p>
              </div>
              <Select
                aria-label="Update bug status"
                value={bug.status}
                onChange={(e) => {
                  updateBugStatus(bug.id, e.target.value as BugReport["status"]);
                  toast({ title: "Bug status updated" });
                }}
                className="h-8 text-xs shrink-0"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </Select>
            </div>
          ))}
        </div>
      )}

      {tab === "playwright" && (
        <div className="space-y-4">
          {playwrightScripts.map((pw) => (
            <div
              key={pw.id}
              className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {pw.name}
                  </span>
                  <Badge
                    variant={pw.lastStatus === "Passed" ? "success" : "error"}
                    dot
                  >
                    {pw.lastStatus}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  icon={<Copy className="h-3.5 w-3.5" />}
                  onClick={() => {
                    navigator.clipboard?.writeText(pw.code);
                    toast({ title: "Playwright script copied" });
                  }}
                >
                  Copy Script
                </Button>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                Target: {pw.targetUrl} · Last run {formatRelativeDate(pw.lastRun)}
              </p>
              <pre className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] p-3 font-mono text-xs overflow-x-auto text-[var(--text-primary)]">
                {pw.code}
              </pre>
            </div>
          ))}
        </div>
      )}

      {tab === "reports" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5 space-y-3">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            Pre-Release Regression Checklist
          </h3>
          <div className="space-y-2 text-xs">
            {[
              { label: "Authentication & tenant isolation verified", ok: true },
              { label: "Stripe webhook signature & idempotency verified", ok: true },
              { label: "Mobile viewport (390px) layout audit", ok: false },
              { label: "Zero TypeScript or ESLint errors on production build", ok: true },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-md border border-[var(--border-neutral)] px-3.5 py-2.5"
              >
                <span className="text-[var(--text-primary)]">{item.label}</span>
                {item.ok ? (
                  <span className="inline-flex items-center gap-1 text-[var(--status-success)] font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Passed
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[var(--status-error)] font-medium">
                    <XCircle className="h-3.5 w-3.5" /> Needs Fix
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={tcModal}
        onClose={() => setTcModal(false)}
        title="Add Test Case"
        footer={
          <>
            <Button variant="ghost" onClick={() => setTcModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="add-tc-form">
              Save Test Case
            </Button>
          </>
        }
      >
        <form id="add-tc-form" onSubmit={handleAddTc} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Test Case Title *
            </label>
            <Input
              required
              value={tcTitle}
              onChange={(e) => setTcTitle(e.target.value)}
              placeholder="e.g. Unauthenticated user redirects to /login"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Project
              </label>
              <Select
                className="w-full"
                value={tcProject}
                onChange={(e) => setTcProject(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Suite
              </label>
              <Select
                className="w-full"
                value={tcSuite}
                onChange={(e) => setTcSuite(e.target.value as TestCase["suite"])}
              >
                <option value="Smoke">Smoke</option>
                <option value="Regression">Regression</option>
                <option value="E2E">E2E</option>
                <option value="API">API</option>
              </Select>
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={bugModal}
        onClose={() => setBugModal(false)}
        title="Log Bug Report"
        footer={
          <>
            <Button variant="ghost" onClick={() => setBugModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="add-bug-form">
              Submit Bug
            </Button>
          </>
        }
      >
        <form id="add-bug-form" onSubmit={handleAddBug} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Bug Title *
            </label>
            <Input
              required
              value={bugTitle}
              onChange={(e) => setBugTitle(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Project
              </label>
              <Select
                className="w-full"
                value={bugProject}
                onChange={(e) => setBugProject(e.target.value)}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Severity
              </label>
              <Select
                className="w-full"
                value={bugSeverity}
                onChange={(e) =>
                  setBugSeverity(e.target.value as BugReport["severity"])
                }
              >
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Reproduction Steps
            </label>
            <Textarea
              rows={3}
              value={bugRepro}
              onChange={(e) => setBugRepro(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
