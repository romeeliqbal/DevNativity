"use client";

import React, { useState } from "react";
import { RotateCcw, Save, Sun, Moon } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useTheme } from "@/components/layout/ThemeProvider";
import { useWorkspace } from "@/context/WorkspaceContext";
import { useToast } from "@/components/ui/Toast";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { resetDemoData } = useWorkspace();
  const { toast } = useToast();

  const [displayName, setDisplayName] = useState("Romee Mercer");
  const [roleTitle, setRoleTitle] = useState("Senior Full-Stack Freelance Engineer");
  const [hourlyRate, setHourlyRate] = useState("$115 / hr");

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Settings"
        description="Configure your developer profile, workspace appearance, and local persistence."
      />

      {/* Profile */}
      <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5 space-y-4">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Developer Profile
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Display Name
            </label>
            <Input
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Default Hourly Rate
            </label>
            <Input
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
            Specialization
          </label>
          <Input
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
          />
        </div>
        <div className="pt-1">
          <Button
            variant="primary"
            size="sm"
            icon={<Save className="h-3.5 w-3.5" />}
            onClick={() => toast({ title: "Profile preferences saved" })}
          >
            Save Profile
          </Button>
        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">
          Appearance
        </h2>
        <p className="text-xs text-[var(--text-secondary)]">
          Choose between the light workspace and dark charcoal surfaces.
        </p>
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={() => setTheme("light")}
            className={`flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium cursor-pointer ${
              theme === "light"
                ? "border-[#32174D] bg-[var(--bg-tinted)] text-[var(--brand-accent-text)]"
                : "border-[var(--border-neutral)] text-[var(--text-secondary)]"
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            Light Mode
          </button>
          <button
            type="button"
            onClick={() => setTheme("dark")}
            className={`flex items-center gap-2 rounded-md border px-4 py-2 text-xs font-medium cursor-pointer ${
              theme === "dark"
                ? "border-[var(--brand-muted)] bg-[var(--bg-tinted)] text-[var(--brand-accent-text)]"
                : "border-[var(--border-neutral)] text-[var(--text-secondary)]"
            }`}
          >
            <Moon className="h-3.5 w-3.5" />
            Dark Mode
          </button>
        </div>
      </section>

      {/* Data Reset */}
      <section className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Reset Demo Workspace
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Restore initial sample projects, workflows, code snippets, and clients.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          icon={<RotateCcw className="h-3.5 w-3.5" />}
          onClick={() => {
            resetDemoData();
            toast({ title: "Workspace restored to default sample data" });
          }}
        >
          Reset Data
        </Button>
      </section>
    </div>
  );
}
