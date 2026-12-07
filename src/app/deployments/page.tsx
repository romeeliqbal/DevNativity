"use client";

import React, { useState } from "react";
import { Rocket, ExternalLink, Terminal, CheckCircle2 } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { DeploymentRecord } from "@/types/devflow";
import { formatRelativeDate } from "@/lib/utils";

export default function DeploymentsPage() {
  const { deployments, projects, triggerDeployment } = useWorkspace();
  const { toast } = useToast();

  const [selectedDep, setSelectedDep] = useState<DeploymentRecord | null>(null);
  const [deployOpen, setDeployOpen] = useState(false);
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [env, setEnv] = useState<DeploymentRecord["environment"]>("Preview");

  const handleDeploy = (e: React.FormEvent) => {
    e.preventDefault();
    triggerDeployment(projectId, env);
    setDeployOpen(false);
    toast({
      title: "Deployment started",
      description: `Building ${env} environment...`,
      type: "info",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deployments"
        description="Monitor hosting providers, environment health, build durations, and production URLs."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Rocket className="h-3.5 w-3.5" />}
            onClick={() => setDeployOpen(true)}
          >
            Trigger Deployment
          </Button>
        }
      />

      {/* Connected Hosting Providers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { name: "Vercel", projects: 2, status: "Operational" },
          { name: "Cloudflare Pages", projects: 1, status: "Operational" },
          { name: "Railway", projects: 1, status: "Degraded Build" },
        ].map((provider) => (
          <div
            key={provider.name}
            className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4 flex items-center justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                {provider.name}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {provider.projects} linked projects
              </p>
            </div>
            <Badge
              variant={provider.status === "Operational" ? "success" : "warning"}
              dot
            >
              {provider.status}
            </Badge>
          </div>
        ))}
      </div>

      {/* Deployment History Table */}
      <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-[var(--border-neutral)] bg-[var(--bg-main)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-2.5 px-4">Project</th>
              <th className="py-2.5 px-4">Environment</th>
              <th className="py-2.5 px-4">Provider</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4">Commit</th>
              <th className="py-2.5 px-4">Duration</th>
              <th className="py-2.5 px-4">Deployed</th>
              <th className="py-2.5 px-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-neutral)] text-[13px]">
            {deployments.map((dep) => (
              <tr
                key={dep.id}
                onClick={() => setSelectedDep(dep)}
                className="hover:bg-[var(--bg-tinted)] cursor-pointer"
              >
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                  {dep.projectName}
                </td>
                <td className="py-3 px-4">
                  <Badge variant={dep.environment === "Production" ? "brand" : "neutral"}>
                    {dep.environment}
                  </Badge>
                </td>
                <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                  {dep.provider}
                </td>
                <td className="py-3 px-4">
                  <Badge
                    variant={
                      dep.status === "Ready"
                        ? "success"
                        : dep.status === "Failed"
                        ? "error"
                        : "warning"
                    }
                    dot
                  >
                    {dep.status}
                  </Badge>
                </td>
                <td className="py-3 px-4 font-mono text-xs text-[var(--text-secondary)]">
                  {dep.branch} · {dep.commitHash}
                </td>
                <td className="py-3 px-4 text-xs text-[var(--text-secondary)]">
                  {dep.duration}
                </td>
                <td className="py-3 px-4 text-xs text-[var(--text-muted)]">
                  {formatRelativeDate(dep.timestamp)}
                </td>
                <td className="py-3 px-4 text-right">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedDep(dep);
                    }}
                  >
                    Logs
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Drawer
        open={Boolean(selectedDep)}
        onClose={() => setSelectedDep(null)}
        title={selectedDep?.projectName || "Deployment"}
        subtitle={
          selectedDep
            ? `${selectedDep.provider} · ${selectedDep.environment} · ${selectedDep.commitHash}`
            : ""
        }
      >
        {selectedDep && (
          <div className="space-y-5 text-xs">
            <div className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] p-3.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">URL</span>
                <a
                  href={selectedDep.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[var(--brand-accent-text)] hover:underline"
                >
                  {selectedDep.url}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[var(--text-muted)]">Status</span>
                <span className="inline-flex items-center gap-1 font-medium text-[var(--text-primary)]">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-success)]" />
                  {selectedDep.status}
                </span>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1.5 mb-2 font-semibold text-[var(--text-primary)]">
                <Terminal className="h-3.5 w-3.5" />
                Build Output
              </div>
              <div className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] p-3 font-mono text-[11px] space-y-1 overflow-x-auto">
                {selectedDep.logs.map((line, i) => (
                  <p key={i} className="text-[var(--text-secondary)]">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        open={deployOpen}
        onClose={() => setDeployOpen(false)}
        title="Trigger Deployment"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeployOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="trigger-deploy-form">
              Deploy Now
            </Button>
          </>
        }
      >
        <form id="trigger-deploy-form" onSubmit={handleDeploy} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Project
            </label>
            <Select
              className="w-full"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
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
              Environment
            </label>
            <Select
              className="w-full"
              value={env}
              onChange={(e) =>
                setEnv(e.target.value as DeploymentRecord["environment"])
              }
            >
              <option value="Preview">Preview</option>
              <option value="Staging">Staging</option>
              <option value="Production">Production</option>
            </Select>
          </div>
        </form>
      </Modal>
    </div>
  );
}
