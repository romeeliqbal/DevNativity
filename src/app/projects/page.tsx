"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  List,
  Plus,
  Search,
  Calendar,
  ExternalLink,
  FolderKanban,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { PlatformSource, ProjectStatus } from "@/types/devflow";
import { formatRelativeDate, formatShortDate } from "@/lib/utils";

export default function ProjectsPage() {
  const { projects, clients, addProject } = useWorkspace();
  const { toast } = useToast();

  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [platformFilter, setPlatformFilter] = useState<string>("All");
  const [createOpen, setCreateOpen] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [clientId, setClientId] = useState(clients[0]?.id || "");
  const [platform, setPlatform] = useState<PlatformSource>("Upwork");
  const [deadline, setDeadline] = useState("2026-12-30");
  const [budget, setBudget] = useState("$4,500");
  const [techInput, setTechInput] = useState("Next.js, TypeScript, PostgreSQL");
  const [description, setDescription] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (statusFilter !== "All" && p.status !== statusFilter) return false;
      if (platformFilter !== "All" && p.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.clientName.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, search, statusFilter, platformFilter]);

  const statusVariant = (status: ProjectStatus) => {
    switch (status) {
      case "Active":
        return "brand";
      case "In Review":
        return "warning";
      case "Completed":
        return "success";
      case "On Hold":
        return "error";
      default:
        return "neutral";
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const client = clients.find((c) => c.id === clientId);
    addProject({
      name: name.trim(),
      clientId: client?.id || "cli-1",
      clientName: client?.name || "Independent Client",
      platform,
      status: "Active",
      progress: 0,
      deadline,
      budget,
      techStack: techInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      description: description.trim() || "Client software delivery project.",
      tasks: [],
      requirements: [],
      documentation: "## Project Overview\n\nInitial technical specification.",
      files: [],
    });
    toast({ title: "Project created", description: name.trim() });
    setName("");
    setDescription("");
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Projects"
        description="Manage client engagements, milestones, repositories, and delivery schedules."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setCreateOpen(true)}
          >
            New Project
          </Button>
        }
      />

      {/* Filter & View Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-1 flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search projects, clients, or stack..."
              className="pl-8"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5">
            <Select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full sm:w-auto"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="In Review">In Review</option>
              <option value="Planning">Planning</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </Select>

            <Select
              aria-label="Filter by platform"
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="w-full sm:w-auto"
            >
              <option value="All">All Platforms</option>
              <option value="Upwork">Upwork</option>
              <option value="Fiverr">Fiverr</option>
              <option value="Direct">Direct</option>
            </Select>
          </div>
        </div>

        <div className="flex items-center rounded-md border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-0.5 self-start sm:self-auto">
          <button
            type="button"
            aria-label="Grid view"
            onClick={() => setView("grid")}
            className={`rounded px-2.5 py-1.5 text-xs font-medium cursor-pointer flex items-center gap-1.5 ${
              view === "grid"
                ? "bg-[var(--bg-tinted)] text-[var(--brand-accent-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Grid
          </button>
          <button
            type="button"
            aria-label="List view"
            onClick={() => setView("list")}
            className={`rounded px-2.5 py-1.5 text-xs font-medium cursor-pointer flex items-center gap-1.5 ${
              view === "list"
                ? "bg-[var(--bg-tinted)] text-[var(--brand-accent-text)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            List
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-5 w-5" />}
          title="No matching projects"
          description="Try adjusting your search or filters, or create a new client project."
          action={
            <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
              Create Project
            </Button>
          }
        />
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((proj) => (
            <Link
              key={proj.id}
              href={`/projects/${proj.id}`}
              className="group flex flex-col justify-between rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4 hover:border-[var(--border-purple)] transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-semibold text-[var(--text-primary)] group-hover:text-[var(--brand-accent-text)] truncate">
                      {proj.name}
                    </h2>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {proj.clientName} · {proj.platform}
                    </p>
                  </div>
                  <Badge variant={statusVariant(proj.status)} dot>
                    {proj.status}
                  </Badge>
                </div>

                <p className="mt-3 text-xs text-[var(--text-secondary)] line-clamp-2">
                  {proj.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {proj.techStack.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[var(--border-neutral)] space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">Progress</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {proj.progress}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#32174D] dark:bg-[#8E6BB8]"
                    style={{ width: `${proj.progress}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    Due {formatShortDate(proj.deadline)}
                  </span>
                  <span>Updated {formatRelativeDate(proj.lastModified)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-[var(--border-neutral)] bg-[var(--bg-main)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <th className="py-2.5 px-4">Project</th>
                <th className="py-2.5 px-4">Client</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4">Stack</th>
                <th className="py-2.5 px-4">Progress</th>
                <th className="py-2.5 px-4">Deadline</th>
                <th className="py-2.5 px-4">Modified</th>
                <th className="py-2.5 px-4 text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-neutral)] text-[13px]">
              {filtered.map((proj) => (
                <tr
                  key={proj.id}
                  className="hover:bg-[var(--bg-tinted)] transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                    <Link href={`/projects/${proj.id}`} className="hover:underline">
                      {proj.name}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">
                    {proj.clientName}{" "}
                    <span className="text-[11px] text-[var(--text-muted)]">
                      ({proj.platform})
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant={statusVariant(proj.status)} dot>
                      {proj.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                    {proj.techStack.slice(0, 3).join(", ")}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2 w-28">
                      <div className="flex-1 h-1.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                        <div
                          className="h-full bg-[#32174D] dark:bg-[#8E6BB8]"
                          style={{ width: `${proj.progress}%` }}
                        />
                      </div>
                      <span className="text-xs text-[var(--text-secondary)]">
                        {proj.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                    {formatShortDate(proj.deadline)}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--text-muted)]">
                    {formatRelativeDate(proj.lastModified)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/projects/${proj.id}`}
                      aria-label={`Open ${proj.name}`}
                      className="inline-flex items-center justify-center rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Project Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Project"
        description="Initialize a client workspace with milestones, repository mapping, and documentation."
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="create-project-form">
              Create Project
            </Button>
          </>
        }
      >
        <form id="create-project-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Project Name *
            </label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Acme SaaS Billing Portal"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Client
              </label>
              <Select
                className="w-full"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
              >
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.company})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Platform
              </label>
              <Select
                className="w-full"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as PlatformSource)}
              >
                <option value="Upwork">Upwork</option>
                <option value="Fiverr">Fiverr</option>
                <option value="Direct">Direct</option>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Target Deadline
              </label>
              <Input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Contract Budget
              </label>
              <Input
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="$4,500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Technology Stack (comma-separated)
            </label>
            <Input
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="Next.js, TypeScript, PostgreSQL"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Project Summary
            </label>
            <Textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Scope, key deliverables, and technical constraints..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
