"use client";

import React, { useState } from "react";
import { Plus, Zap, Clock } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Input, Select } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { formatRelativeDate } from "@/lib/utils";

export default function AutomationsPage() {
  const { automations, toggleAutomation, addAutomation } = useWorkspace();
  const { toast } = useToast();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [trigger, setTrigger] = useState("GitHub Pull Request Opened");
  const [action, setAction] = useState("Execute Smoke Playwright Suite");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addAutomation({
      name: name.trim(),
      description: description.trim() || "Automated workspace rule.",
      trigger,
      action,
      enabled: true,
    });
    setName("");
    setDescription("");
    setCreateOpen(false);
    toast({ title: "Automation created" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automations"
        description="Configure event-driven triggers and scheduled actions across projects, GitHub, and QA."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="h-3.5 w-3.5" />}
            onClick={() => setCreateOpen(true)}
          >
            New Automation
          </Button>
        }
      />

      <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)]">
        {automations.map((rule) => (
          <div
            key={rule.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Zap className="h-4 w-4 text-[var(--brand-accent-text)] shrink-0" />
                <span className="text-sm font-semibold text-[var(--text-primary)]">
                  {rule.name}
                </span>
                <Badge variant={rule.enabled ? "success" : "neutral"} dot>
                  {rule.enabled ? "Enabled" : "Disabled"}
                </Badge>
              </div>
              <p className="text-xs text-[var(--text-secondary)]">
                {rule.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[var(--text-muted)] pt-1">
                <span>
                  <strong className="text-[var(--text-secondary)]">Trigger:</strong>{" "}
                  {rule.trigger}
                </span>
                <span>→</span>
                <span>
                  <strong className="text-[var(--text-secondary)]">Action:</strong>{" "}
                  {rule.action}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {rule.runCount} runs · Last {formatRelativeDate(rule.lastRun)}
                </span>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={rule.enabled}
              aria-label={`Toggle ${rule.name}`}
              onClick={() => {
                toggleAutomation(rule.id);
                toast({
                  title: rule.enabled ? "Automation paused" : "Automation enabled",
                });
              }}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                rule.enabled ? "bg-[#32174D]" : "bg-[var(--border-neutral)]"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  rule.enabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        ))}
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Automation Rule"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="add-auto-form">
              Create Rule
            </Button>
          </>
        }
      >
        <form id="add-auto-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Rule Name *
            </label>
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Notify client on production deploy"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Trigger
            </label>
            <Select
              className="w-full"
              value={trigger}
              onChange={(e) => setTrigger(e.target.value)}
            >
              <option value="GitHub Pull Request Opened">
                GitHub Pull Request Opened
              </option>
              <option value="Deployment Ready (Production)">
                Deployment Ready (Production)
              </option>
              <option value="Daily Schedule (09:00 UTC)">
                Daily Schedule (09:00 UTC)
              </option>
              <option value="Client Revision Logged">Client Revision Logged</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Action
            </label>
            <Select
              className="w-full"
              value={action}
              onChange={(e) => setAction(e.target.value)}
            >
              <option value="Execute Smoke Playwright Suite">
                Execute Smoke Playwright Suite
              </option>
              <option value="Post summary to Client Portal & Slack">
                Post summary to Client Portal & Slack
              </option>
              <option value="Create High-Priority Task">
                Create High-Priority Task
              </option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Description
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional summary of what this automation handles..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
