"use client";

import React from "react";
import {
  GitBranch,
  GitCommitHorizontal,
  GitPullRequest,
  Link2,
  RefreshCw,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { formatRelativeDate } from "@/lib/utils";

export default function GitHubPage() {
  const {
    repos,
    projects,
    githubConnected,
    setGithubConnected,
    mapRepoToProject,
  } = useWorkspace();
  const { toast } = useToast();

  return (
    <div className="space-y-6">
      <PageHeader
        title="GitHub Integration"
        description="Connect your GitHub account, monitor repository sync status, and map repos to client projects."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw className="h-3.5 w-3.5" />}
              onClick={() => toast({ title: "Repositories synced" })}
            >
              Sync Now
            </Button>
            <Button
              variant={githubConnected ? "secondary" : "primary"}
              size="sm"
              icon={<Link2 className="h-3.5 w-3.5" />}
              onClick={() => {
                setGithubConnected(!githubConnected);
                toast({
                  title: githubConnected
                    ? "GitHub disconnected"
                    : "GitHub connected as romee-dev",
                });
              }}
            >
              {githubConnected ? "Connected (romee-dev)" : "Connect GitHub"}
            </Button>
          </div>
        }
      />

      {!githubConnected ? (
        <div className="rounded-lg border border-dashed border-[var(--border-neutral)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            GitHub Account Not Connected
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Connect GitHub to inspect recent commits, branch statuses, and link repositories to projects.
          </p>
          <Button
            variant="primary"
            size="sm"
            className="mt-4"
            onClick={() => setGithubConnected(true)}
          >
            Connect GitHub
          </Button>
        </div>
      ) : (
        <>
          {/* Connected Repos Table */}
          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[740px]">
              <thead>
                <tr className="border-b border-[var(--border-neutral)] bg-[var(--bg-main)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <th className="py-2.5 px-4">Repository</th>
                  <th className="py-2.5 px-4">Branch</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Latest Commit</th>
                  <th className="py-2.5 px-4">PRs</th>
                  <th className="py-2.5 px-4">Mapped Project</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-neutral)] text-[13px]">
                {repos.map((repo) => (
                  <tr key={repo.id} className="hover:bg-[var(--bg-tinted)]">
                    <td className="py-3 px-4">
                      <p className="font-mono font-medium text-[var(--text-primary)]">
                        {repo.owner}/{repo.name}
                      </p>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {repo.visibility}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-[var(--text-secondary)]">
                        <GitBranch className="h-3.5 w-3.5" />
                        {repo.branch}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        variant={
                          repo.status === "Synced"
                            ? "success"
                            : repo.status === "Behind"
                            ? "warning"
                            : "error"
                        }
                        dot
                      >
                        {repo.status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 max-w-xs">
                      <p className="text-xs text-[var(--text-primary)] truncate">
                        <span className="font-mono text-[var(--brand-accent-text)] mr-1.5">
                          {repo.lastCommit.hash}
                        </span>
                        {repo.lastCommit.message}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {formatRelativeDate(repo.lastCommit.timestamp)}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
                        <GitPullRequest className="h-3.5 w-3.5" />
                        {repo.openPRs}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <Select
                        aria-label={`Map ${repo.name} to project`}
                        value={repo.projectId || ""}
                        onChange={(e) => {
                          mapRepoToProject(repo.id, e.target.value);
                          toast({ title: "Project mapping updated" });
                        }}
                        className="h-8 text-xs"
                      >
                        <option value="">Unmapped</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Recent Commits Feed */}
          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)]">
            <div className="border-b border-[var(--border-neutral)] px-4 py-3">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Recent Commits Across Repositories
              </h2>
            </div>
            <div className="divide-y divide-[var(--border-neutral)]">
              {repos.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <GitCommitHorizontal className="h-4 w-4 text-[var(--brand-muted)] shrink-0" />
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--text-primary)] truncate">
                        {r.lastCommit.message}
                      </p>
                      <p className="text-[var(--text-secondary)]">
                        {r.owner}/{r.name} ({r.branch}) ·{" "}
                        <span className="font-mono">{r.lastCommit.hash}</span>
                      </p>
                    </div>
                  </div>
                  <span className="text-[var(--text-muted)] shrink-0">
                    {formatRelativeDate(r.lastCommit.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
