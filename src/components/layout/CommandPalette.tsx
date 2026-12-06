"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FolderKanban,
  GitBranch,
  Code2,
  BookOpen,
  Users,
  ArrowRight,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { projects, workflows, snippets, notes, clients } = useWorkspace();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (open) onClose();
      } else if (e.key === "Escape" && open) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list: {
      id: string;
      label: string;
      meta: string;
      href: string;
      group: string;
      icon: React.ReactNode;
    }[] = [];

    projects.forEach((p) => {
      if (!q || p.name.toLowerCase().includes(q) || p.clientName.toLowerCase().includes(q)) {
        list.push({
          id: p.id,
          label: p.name,
          meta: `${p.clientName} · ${p.status}`,
          href: `/projects/${p.id}`,
          group: "Projects",
          icon: <FolderKanban className="h-3.5 w-3.5" />,
        });
      }
    });

    workflows.forEach((w) => {
      if (!q || w.name.toLowerCase().includes(q)) {
        list.push({
          id: w.id,
          label: w.name,
          meta: `${w.nodes.length} steps · ${w.category}`,
          href: `/workflows?id=${w.id}`,
          group: "Workflows",
          icon: <GitBranch className="h-3.5 w-3.5" />,
        });
      }
    });

    snippets.forEach((s) => {
      if (
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
      ) {
        list.push({
          id: s.id,
          label: s.title,
          meta: `${s.language} · ${s.category}`,
          href: `/code-library?id=${s.id}`,
          group: "Code Library",
          icon: <Code2 className="h-3.5 w-3.5" />,
        });
      }
    });

    notes.forEach((n) => {
      if (!q || n.title.toLowerCase().includes(q)) {
        list.push({
          id: n.id,
          label: n.title,
          meta: n.folder,
          href: `/knowledge-base?id=${n.id}`,
          group: "Knowledge Base",
          icon: <BookOpen className="h-3.5 w-3.5" />,
        });
      }
    });

    clients.forEach((c) => {
      if (!q || c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q)) {
        list.push({
          id: c.id,
          label: c.name,
          meta: `${c.company} · ${c.platform}`,
          href: `/clients?id=${c.id}`,
          group: "Clients",
          icon: <Users className="h-3.5 w-3.5" />,
        });
      }
    });

    return list.slice(0, 12);
  }, [query, projects, workflows, snippets, notes, clients]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] overflow-hidden">
        <div className="flex items-center gap-2.5 border-b border-[var(--border-neutral)] px-4 py-3">
          <Search className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, workflows, snippets, notes, clients..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <kbd className="hidden sm:inline-flex items-center rounded border border-[var(--border-neutral)] bg-[var(--bg-secondary)] px-1.5 py-0.5 text-[11px] font-mono text-[var(--text-muted)]">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No matching workspace items found.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((item) => (
                <li key={`${item.group}-${item.id}`}>
                  <button
                    type="button"
                    onClick={() => {
                      router.push(item.href);
                      onClose();
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-md px-3 py-2 text-left hover:bg-[var(--bg-tinted)] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-[var(--text-muted)] group-hover:text-[var(--brand-accent-text)] shrink-0">
                        {item.icon}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-[var(--text-secondary)] truncate">
                          {item.group} · {item.meta}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)] opacity-0 group-hover:opacity-100 shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
