"use client";

import React, { useState } from "react";
import {
  Send,
  Paperclip,
  Code2,
  Plus,
  TerminalSquare,
  FileCode,
  X,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  codeBlock?: string;
  timestamp: string;
}

interface Conversation {
  id: string;
  title: string;
  projectId: string;
  mode: string;
  messages: ChatMessage[];
}

const MODES = [
  "Requirement Analysis",
  "Code Review",
  "Bug Analysis",
  "Code Explanation",
  "Documentation Generation",
  "Workflow Generation",
];

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: "conv-1",
    title: "Northstar CSV Export & Timezone Edge Cases",
    projectId: "proj-1",
    mode: "Bug Analysis",
    messages: [
      {
        id: "m-1",
        role: "user",
        content:
          "Review the carrier manifest CSV filter for UTC midnight boundary bugs when dispatchers filter in EST.",
        timestamp: "10:14 AM",
      },
      {
        id: "m-2",
        role: "assistant",
        content:
          "When filtering a `DATE` column or `YYYY-MM-DD` range from an EST client against UTC timestamps in PostgreSQL, `created_at <= '2026-12-01'` truncates shipments created after 19:00 EST.\n\nRecommended fix: convert the client's local start/end dates into explicit ISO-8601 UTC bounds before querying Prisma.",
        codeBlock: `const startUtc = fromZonedTime(\`\${fromDate} 00:00:00\`, clientTimezone);\nconst endUtc = fromZonedTime(\`\${toDate} 23:59:59.999\`, clientTimezone);`,
        timestamp: "10:14 AM",
      },
    ],
  },
  {
    id: "conv-2",
    title: "Kinetix Storefront Cache Invalidation",
    projectId: "proj-2",
    mode: "Code Review",
    messages: [
      {
        id: "m-3",
        role: "user",
        content: "Should we use revalidateTag or full path revalidation on Shopify inventory webhooks?",
        timestamp: "Yesterday",
      },
      {
        id: "m-4",
        role: "assistant",
        content:
          "Use `revalidateTag(\`product-\${handle}\`)` inside your verified Shopify webhook route so only the affected PDP and collection cache entries invalidate instead of purging the entire storefront.",
        timestamp: "Yesterday",
      },
    ],
  },
];

export default function AssistantPage() {
  const { projects } = useWorkspace();
  const [conversations, setConversations] =
    useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [activeId, setActiveId] = useState(INITIAL_CONVERSATIONS[0].id);
  const [projectId, setProjectId] = useState(projects[0]?.id || "");
  const [mode, setMode] = useState(MODES[0]);
  const [prompt, setPrompt] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [showCodeBox, setShowCodeBox] = useState(false);
  const [attachments, setAttachments] = useState<string[]>([]);

  const activeConv =
    conversations.find((c) => c.id === activeId) || conversations[0];
  const activeProject = projects.find((p) => p.id === projectId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && !codeInput.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: prompt.trim() || "Analyze attached code snippet.",
      codeBlock: codeInput.trim() || undefined,
      timestamp: "Just now",
    };

    const projectLabel = activeProject ? activeProject.name : "Workspace";
    const stackLabel = activeProject?.techStack.join(", ") || "TypeScript";

    const replyMsg: ChatMessage = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      content: `[${mode} · ${projectLabel}]\n\nEvaluated against your ${stackLabel} stack:\n1. Validate input boundaries with Zod before database writes.\n2. Ensure error paths return structured JSON with HTTP status codes.\n3. Add a regression test case in QA & Testing before staging deploy.`,
      timestamp: "Just now",
    };

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, messages: [...c.messages, userMsg, replyMsg] }
          : c
      )
    );
    setPrompt("");
    setCodeInput("");
    setShowCodeBox(false);
    setAttachments([]);
  };

  const createNewConversation = () => {
    const created: Conversation = {
      id: `conv-${Date.now()}`,
      title: `Session — ${activeProject?.name || "General"}`,
      projectId,
      mode,
      messages: [],
    };
    setConversations((prev) => [created, ...prev]);
    setActiveId(created.id);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Developer Assistant"
        description="Context-aware engineering workspace for requirement analysis, code review, debugging, and documentation."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="h-3.5 w-3.5" />}
            onClick={createNewConversation}
          >
            New Session
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 items-start">
        {/* Saved Conversations */}
        <aside className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] flex flex-col max-h-[240px] lg:max-h-[660px]">
          <div className="border-b border-[var(--border-neutral)] px-3.5 py-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Saved Sessions
            </p>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-neutral)]">
            {conversations.map((conv) => (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  setActiveId(conv.id);
                  setProjectId(conv.projectId);
                }}
                className={`w-full text-left p-3 cursor-pointer transition-colors ${
                  conv.id === activeConv.id
                    ? "bg-[var(--bg-tinted)]"
                    : "hover:bg-[var(--bg-main)]"
                }`}
              >
                <p className="text-[13px] font-medium text-[var(--text-primary)] line-clamp-1">
                  {conv.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {conv.mode} · {conv.messages.length} msgs
                </p>
              </button>
            ))}
          </div>
        </aside>

        {/* Main Workbench */}
        <div className="lg:col-span-3 min-w-0 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] flex flex-col min-h-[580px] max-h-[680px]">
          {/* Context Bar */}
          <div className="border-b border-[var(--border-neutral)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 bg-[var(--bg-main)]">
            <div className="flex flex-wrap items-center gap-2">
              <Select
                aria-label="Select project context"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="h-8 text-xs"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    Context: {p.name}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Select analysis mode"
                value={mode}
                onChange={(e) => setMode(e.target.value)}
                className="h-8 text-xs"
              >
                {MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </Select>
            </div>

            {activeProject && (
              <div className="hidden sm:flex items-center gap-1.5">
                {activeProject.techStack.slice(0, 3).map((t) => (
                  <Badge key={t} variant="neutral">
                    {t}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {activeConv.messages.length === 0 ? (
              <div className="py-16 text-center space-y-2">
                <TerminalSquare className="h-6 w-6 mx-auto text-[var(--brand-muted)]" />
                <p className="text-sm font-medium text-[var(--text-primary)]">
                  Ready for {mode}
                </p>
                <p className="text-xs text-[var(--text-secondary)] max-w-md mx-auto">
                  Project context is bound to{" "}
                  <span className="font-medium">{activeProject?.name}</span>. Paste code,
                  attach a specification, or ask a technical question below.
                </p>
              </div>
            ) : (
              activeConv.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-lg border p-3.5 ${
                    msg.role === "user"
                      ? "border-[var(--border-purple)] bg-[var(--bg-tinted)] ml-6 sm:ml-14"
                      : "border-[var(--border-neutral)] bg-[var(--bg-main)] mr-6 sm:mr-14"
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] mb-1.5">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {msg.role === "user" ? "Romee" : "DevFlow Assistant"}
                    </span>
                    <span>{msg.timestamp}</span>
                  </div>
                  <p className="text-[13px] text-[var(--text-primary)] whitespace-pre-line leading-relaxed">
                    {msg.content}
                  </p>
                  {msg.codeBlock && (
                    <pre className="mt-2.5 rounded-md border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3 font-mono text-xs overflow-x-auto text-[var(--text-primary)]">
                      {msg.codeBlock}
                    </pre>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="border-t border-[var(--border-neutral)] p-3 space-y-2 bg-[var(--bg-surface)]"
          >
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {attachments.map((file) => (
                  <span
                    key={file}
                    className="inline-flex items-center gap-1 rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] text-[var(--text-primary)]"
                  >
                    <FileCode className="h-3 w-3" />
                    {file}
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((f) => f !== file))
                      }
                      className="cursor-pointer text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {showCodeBox && (
              <Textarea
                rows={4}
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Paste TypeScript, SQL, or stack trace for analysis..."
                className="font-mono text-xs"
              />
            )}

            <div className="flex items-end gap-2">
              <Textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={`Ask about ${activeProject?.name || "your code"} (${mode})...`}
                className="flex-1 resize-none"
              />
              <div className="flex flex-col gap-1.5 shrink-0">
                <div className="flex gap-1">
                  <button
                    type="button"
                    title="Attach code block"
                    onClick={() => setShowCodeBox((v) => !v)}
                    className={`rounded-md border border-[var(--border-neutral)] p-2 cursor-pointer ${
                      showCodeBox
                        ? "bg-[var(--bg-tinted)] text-[var(--brand-accent-text)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]"
                    }`}
                  >
                    <Code2 className="h-4 w-4" />
                  </button>
                  <label
                    title="Attach file"
                    className="rounded-md border border-[var(--border-neutral)] p-2 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <Paperclip className="h-4 w-4" />
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setAttachments((prev) => [...prev, f.name]);
                      }}
                    />
                  </label>
                </div>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  icon={<Send className="h-3.5 w-3.5" />}
                >
                  Send
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
