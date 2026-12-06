"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckSquare,
  Square,
  Plus,
  GitBranch,
  FileText,
  Folder,
  Code2,
  History,
  Rocket,
  ExternalLink,
  Copy,
  Save,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { Input, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { formatRelativeDate, formatShortDate } from "@/lib/utils";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    projects,
    snippets,
    repos,
    deployments,
    toggleProjectTask,
    addProjectTask,
    updateProject,
    triggerDeployment,
  } = useWorkspace();
  const { toast } = useToast();

  const project = projects.find((p) => p.id === params?.id);
  const [activeTab, setActiveTab] = useState("overview");
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [docDraft, setDocDraft] = useState(project?.documentation || "");

  if (!project) {
    return (
      <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-8 text-center">
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">
          Project not found
        </h1>
        <p className="mt-1 text-xs text-[var(--text-secondary)]">
          The requested project does not exist in your workspace.
        </p>
        <Link href="/projects" className="mt-4 inline-block">
          <Button variant="outline" size="sm">
            Back to Projects
          </Button>
        </Link>
      </div>
    );
  }

  const projectSnippets = snippets.filter((s) => s.projectId === project.id);
  const projectRepo = repos.find((r) => r.projectId === project.id);
  const projectDeployments = deployments.filter((d) => d.projectId === project.id);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    addProjectTask(project.id, {
      title: newTaskTitle.trim(),
      milestone: "Delivery",
      status: "Todo",
      priority: "Medium",
      dueDate: project.deadline,
    });
    setNewTaskTitle("");
    toast({ title: "Task added" });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            My Projects
          </Link>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {project.name}
            </h1>
            <Badge variant="brand" dot>
              {project.status}
            </Badge>
            <Badge variant="neutral">{project.platform}</Badge>
          </div>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Client: {project.clientName} · Budget: {project.budget} · Deadline:{" "}
            {formatShortDate(project.deadline)}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {project.deploymentUrl && (
            <a
              href={project.deploymentUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex"
            >
              <Button
                variant="outline"
                size="sm"
                icon={<ExternalLink className="h-3.5 w-3.5" />}
              >
                Preview
              </Button>
            </a>
          )}
          <Button
            variant="primary"
            size="sm"
            icon={<Rocket className="h-3.5 w-3.5" />}
            onClick={() => {
              triggerDeployment(project.id, "Preview");
              toast({
                title: "Deployment triggered",
                description: `Building preview for ${project.name}`,
              });
            }}
          >
            Deploy Preview
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "requirements", label: "Requirements", count: project.requirements.length },
          { id: "tasks", label: "Tasks & Milestones", count: project.tasks.length },
          { id: "github", label: "GitHub Repo" },
          { id: "docs", label: "Documentation" },
          { id: "files", label: "Files", count: project.files.length },
          { id: "snippets", label: "Snippets", count: projectSnippets.length },
          { id: "activity", label: "Activity" },
          { id: "deployments", label: "Deployments", count: projectDeployments.length },
        ]}
      />

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-5">
            <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Project Scope & Summary
              </h2>
              <p className="mt-2 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {project.description}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded bg-[var(--bg-secondary)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                  Completion Progress
                </h2>
                <span className="text-sm font-semibold text-[var(--brand-accent-text)]">
                  {project.progress}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#32174D] dark:bg-[#8E6BB8]"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                {project.tasks.filter((t) => t.status === "Done").length} of{" "}
                {project.tasks.length} tracked tasks completed.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5 space-y-3 h-fit">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              Metadata
            </h2>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[var(--text-muted)]">Client</dt>
                <dd className="font-medium text-[var(--text-primary)]">{project.clientName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-muted)]">Source</dt>
                <dd className="font-medium text-[var(--text-primary)]">{project.platform}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-muted)]">Deadline</dt>
                <dd className="font-medium text-[var(--text-primary)]">{project.deadline}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-muted)]">Repository</dt>
                <dd className="font-mono text-[var(--text-primary)]">
                  {project.repoName || "Unlinked"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[var(--text-muted)]">Last Updated</dt>
                <dd className="text-[var(--text-secondary)]">
                  {formatRelativeDate(project.lastModified)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}

      {activeTab === "requirements" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)]">
          {project.requirements.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No formal requirements recorded yet.
            </div>
          ) : (
            project.requirements.map((req) => (
              <div key={req.id} className="p-4 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                    {req.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {req.description}
                  </p>
                </div>
                <Badge
                  variant={
                    req.status === "Approved"
                      ? "success"
                      : req.status === "Revised"
                      ? "warning"
                      : "neutral"
                  }
                >
                  {req.status}
                </Badge>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "tasks" && (
        <div className="space-y-4">
          <form onSubmit={handleAddTask} className="flex gap-2">
            <Input
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a milestone task..."
              className="max-w-md"
            />
            <Button type="submit" variant="primary" size="md" icon={<Plus className="h-3.5 w-3.5" />}>
              Add Task
            </Button>
          </form>

          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)]">
            {project.tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg-tinted)] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleProjectTask(project.id, task.id)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                >
                  {task.status === "Done" ? (
                    <CheckSquare className="h-4 w-4 text-[var(--status-success)] shrink-0" />
                  ) : (
                    <Square className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p
                      className={`text-[13px] font-medium ${
                        task.status === "Done"
                          ? "line-through text-[var(--text-muted)]"
                          : "text-[var(--text-primary)]"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {task.milestone} · Due {formatShortDate(task.dueDate)}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge
                    variant={
                      task.priority === "High"
                        ? "error"
                        : task.priority === "Medium"
                        ? "warning"
                        : "neutral"
                    }
                  >
                    {task.priority}
                  </Badge>
                  <Badge
                    variant={
                      task.status === "Done"
                        ? "success"
                        : task.status === "In Progress"
                        ? "brand"
                        : "neutral"
                    }
                  >
                    {task.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "github" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5">
          {projectRepo ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <GitBranch className="h-4 w-4 text-[var(--brand-accent-text)]" />
                  <span className="font-mono text-sm font-semibold text-[var(--text-primary)]">
                    {projectRepo.owner}/{projectRepo.name}
                  </span>
                  <Badge variant="success" dot>
                    {projectRepo.status}
                  </Badge>
                </div>
                <Badge variant="neutral">Branch: {projectRepo.branch}</Badge>
              </div>
              <div className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] p-3.5 text-xs">
                <p className="font-medium text-[var(--text-primary)]">
                  Latest Commit: <span className="font-mono">{projectRepo.lastCommit.hash}</span>
                </p>
                <p className="mt-1 text-[var(--text-secondary)]">
                  {projectRepo.lastCommit.message} ·{" "}
                  {formatRelativeDate(projectRepo.lastCommit.timestamp)}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">
              No GitHub repository linked yet. Map a repository from{" "}
              <Link href="/github" className="text-[var(--brand-accent-text)] underline">
                GitHub Integration
              </Link>
              .
            </p>
          )}
        </div>
      )}

      {activeTab === "docs" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-[var(--brand-accent-text)]" />
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Technical Documentation
              </h2>
            </div>
            <Button
              size="sm"
              variant="primary"
              icon={<Save className="h-3.5 w-3.5" />}
              onClick={() => {
                updateProject(project.id, { documentation: docDraft });
                toast({ title: "Documentation saved" });
              }}
            >
              Save Notes
            </Button>
          </div>
          <Textarea
            rows={10}
            value={docDraft}
            onChange={(e) => setDocDraft(e.target.value)}
            className="font-mono text-xs"
          />
        </div>
      )}

      {activeTab === "files" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)]">
          {project.files.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No files uploaded to this project.
            </div>
          ) : (
            project.files.map((f) => (
              <div key={f.id} className="flex items-center justify-between px-4 py-3 text-xs">
                <div className="flex items-center gap-2.5">
                  <Folder className="h-4 w-4 text-[var(--brand-muted)]" />
                  <span className="font-medium text-[var(--text-primary)]">{f.name}</span>
                  <Badge variant="neutral">{f.type}</Badge>
                </div>
                <span className="text-[var(--text-muted)]">
                  {f.size} · Updated {f.updatedAt}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "snippets" && (
        <div className="space-y-3">
          {projectSnippets.length === 0 ? (
            <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-8 text-center text-xs text-[var(--text-muted)]">
              No project-specific code snippets linked yet.
            </div>
          ) : (
            projectSnippets.map((s) => (
              <div
                key={s.id}
                className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <Code2 className="h-4 w-4 text-[var(--brand-accent-text)]" />
                    <span className="text-sm font-medium text-[var(--text-primary)]">
                      {s.title}
                    </span>
                    <Badge variant="brand">{s.language}</Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Copy className="h-3.5 w-3.5" />}
                    onClick={() => {
                      navigator.clipboard?.writeText(s.code);
                      toast({ title: "Snippet copied" });
                    }}
                  >
                    Copy
                  </Button>
                </div>
                <pre className="rounded-md bg-[var(--bg-main)] border border-[var(--border-neutral)] p-3 text-xs font-mono overflow-x-auto text-[var(--text-primary)]">
                  {s.code}
                </pre>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "activity" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)]">
          {project.activity.map((a) => (
            <div key={a.id} className="flex items-center justify-between px-4 py-3 text-xs">
              <div className="flex items-center gap-2.5">
                <History className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <div>
                  <p className="font-medium text-[var(--text-primary)]">{a.action}</p>
                  <p className="text-[var(--text-secondary)]">{a.detail}</p>
                </div>
              </div>
              <span className="text-[var(--text-muted)]">
                {formatRelativeDate(a.timestamp)}
              </span>
            </div>
          ))}
        </div>
      )}

      {activeTab === "deployments" && (
        <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)]">
          {projectDeployments.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No deployments recorded for this project yet.
            </div>
          ) : (
            projectDeployments.map((d) => (
              <div
                key={d.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 py-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        d.status === "Ready"
                          ? "success"
                          : d.status === "Failed"
                          ? "error"
                          : "warning"
                      }
                      dot
                    >
                      {d.status}
                    </Badge>
                    <span className="font-medium text-[var(--text-primary)]">
                      {d.environment} via {d.provider}
                    </span>
                    <span className="font-mono text-[var(--text-muted)]">
                      ({d.commitHash})
                    </span>
                  </div>
                  <p className="mt-1 text-[var(--text-secondary)]">{d.url}</p>
                </div>
                <span className="text-[var(--text-muted)]">
                  {d.duration} · {formatRelativeDate(d.timestamp)}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
