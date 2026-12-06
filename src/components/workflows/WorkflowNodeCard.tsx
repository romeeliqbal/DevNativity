"use client";

import React from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { CheckCircle2, Clock, GitFork, PlayCircle, Flag } from "lucide-react";
import { WorkflowNodeData } from "@/types/devflow";
import { cn } from "@/lib/utils";

export function WorkflowNodeCard({ data, selected }: NodeProps) {
  const nodeData = data as unknown as WorkflowNodeData;
  const doneCount = nodeData.checklist?.filter((c) => c.done).length || 0;
  const totalCount = nodeData.checklist?.length || 0;

  const statusStyles: Record<WorkflowNodeData["status"], string> = {
    idle: "border-[var(--border-neutral)]",
    running: "border-[#32174D] dark:border-[#8E6BB8] ring-2 ring-[#32174D]/15",
    completed: "border-[var(--status-success)]",
    skipped: "border-[var(--border-neutral)] opacity-60",
  };

  const typeIcon = () => {
    switch (nodeData.stepType) {
      case "trigger":
        return <PlayCircle className="h-3.5 w-3.5 text-[var(--brand-accent-text)]" />;
      case "condition":
        return <GitFork className="h-3.5 w-3.5 text-[var(--status-warning)]" />;
      case "delivery":
        return <Flag className="h-3.5 w-3.5 text-[var(--status-success)]" />;
      default:
        return <CheckCircle2 className="h-3.5 w-3.5 text-[var(--text-muted)]" />;
    }
  };

  return (
    <div
      className={cn(
        "w-56 rounded-lg border bg-[var(--bg-surface)] p-3 shadow-[var(--shadow-sm)] transition-all",
        statusStyles[nodeData.status || "idle"],
        selected && "ring-2 ring-[var(--brand-muted)] border-[var(--brand-muted)]"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !bg-[#4A2B68] !border-2 !border-[var(--bg-surface)]"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {typeIcon()}
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {nodeData.stepType}
          </span>
        </div>
        <span className="inline-flex items-center gap-1 text-[10px] text-[var(--text-muted)] shrink-0">
          <Clock className="h-2.5 w-2.5" />
          {nodeData.estimatedTime || "30m"}
        </span>
      </div>

      <p className="mt-1.5 text-[13px] font-semibold text-[var(--text-primary)] leading-snug">
        {nodeData.title}
      </p>
      <p className="mt-1 text-[11px] text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
        {nodeData.description}
      </p>

      <div className="mt-2.5 pt-2 border-t border-[var(--border-neutral)] flex items-center justify-between text-[11px]">
        <span className="text-[var(--text-muted)]">
          Checklist: {doneCount}/{totalCount}
        </span>
        <span
          className={cn(
            "font-medium capitalize",
            nodeData.status === "completed"
              ? "text-[var(--status-success)]"
              : nodeData.status === "running"
              ? "text-[var(--brand-accent-text)]"
              : "text-[var(--text-muted)]"
          )}
        >
          {nodeData.status}
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !bg-[#4A2B68] !border-2 !border-[var(--bg-surface)]"
      />
    </div>
  );
}
