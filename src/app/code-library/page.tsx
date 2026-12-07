"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Star,
  Copy,
  Edit3,
  Trash2,
  History,
  Code2,
  Save,
  X,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { useToast } from "@/components/ui/Toast";
import { CodeSnippet } from "@/types/devflow";
import { formatRelativeDate } from "@/lib/utils";

export default function CodeLibraryPage() {
  const {
    snippets,
    addSnippet,
    updateSnippet,
    deleteSnippet,
    toggleSnippetFavorite,
  } = useWorkspace();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("All");
  const [catFilter, setCatFilter] = useState("All");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(snippets[0]?.id || "");
  const [detailTab, setDetailTab] = useState("code");
  const [editing, setEditing] = useState(false);
  const [editCode, setEditCode] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [createOpen, setCreateOpen] = useState(false);

  // Create form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState<CodeSnippet["language"]>("TypeScript");
  const [category, setCategory] = useState<CodeSnippet["category"]>("API");
  const [tags, setTags] = useState("Next.js, Auth");
  const [code, setCode] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return snippets.filter((s) => {
      if (onlyFavorites && !s.favorite) return false;
      if (langFilter !== "All" && s.language !== langFilter) return false;
      if (catFilter !== "All" && s.category !== catFilter) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [snippets, search, langFilter, catFilter, onlyFavorites]);

  const activeSnippet = useMemo(
    () => snippets.find((s) => s.id === selectedId) || filtered[0] || null,
    [snippets, selectedId, filtered]
  );

  const startEdit = () => {
    if (!activeSnippet) return;
    setEditCode(activeSnippet.code);
    setEditDesc(activeSnippet.description);
    setEditing(true);
    setDetailTab("code");
  };

  const saveEdit = () => {
    if (!activeSnippet) return;
    updateSnippet(
      activeSnippet.id,
      { code: editCode, description: editDesc },
      "Updated via Code Library editor"
    );
    setEditing(false);
    toast({ title: "Snippet updated", description: "New version recorded." });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !code.trim()) return;
    const created = addSnippet({
      title: title.trim(),
      description: description.trim() || "Reusable developer snippet.",
      language,
      category,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      favorite: false,
      code,
    });
    setSelectedId(created.id);
    setTitle("");
    setDescription("");
    setCode("");
    setCreateOpen(false);
    toast({ title: "Snippet saved", description: created.title });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Code Library"
        description="Reusable patterns, database queries, auth guards, and deployment scripts with version history."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setCreateOpen(true)}
          >
            New Snippet
          </Button>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2.5">
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search snippets or tags..."
            className="pl-8"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            aria-label="Filter by language"
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
          >
            <option value="All">All Languages</option>
            <option value="TypeScript">TypeScript</option>
            <option value="TSX">TSX</option>
            <option value="SQL">SQL</option>
            <option value="Bash">Bash</option>
            <option value="Python">Python</option>
          </Select>
          <Select
            aria-label="Filter by category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
          >
            <option value="All">All Categories</option>
            <option value="API">API</option>
            <option value="Auth">Auth</option>
            <option value="UI">UI</option>
            <option value="Database">Database</option>
            <option value="DevOps">DevOps</option>
            <option value="Testing">Testing</option>
          </Select>
          <Button
            size="md"
            variant={onlyFavorites ? "primary" : "outline"}
            icon={<Star className={`h-3.5 w-3.5 ${onlyFavorites ? "fill-current" : ""}`} />}
            onClick={() => setOnlyFavorites((v) => !v)}
          >
            Favorites
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Code2 className="h-5 w-5" />}
          title="No snippets found"
          description="Adjust your filters or save a new reusable snippet."
          action={
            <Button size="sm" variant="primary" onClick={() => setCreateOpen(true)}>
              New Snippet
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
          {/* Snippet List */}
          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)] max-h-[320px] lg:max-h-[640px] overflow-y-auto">
            {filtered.map((snip) => {
              const active = activeSnippet?.id === snip.id;
              return (
                <button
                  key={snip.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(snip.id);
                    setEditing(false);
                  }}
                  className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                    active ? "bg-[var(--bg-tinted)]" : "hover:bg-[var(--bg-main)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[13px] font-semibold text-[var(--text-primary)] line-clamp-1">
                      {snip.title}
                    </p>
                    {snip.favorite && (
                      <Star className="h-3.5 w-3.5 text-[var(--status-warning)] fill-current shrink-0 mt-0.5" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] line-clamp-2">
                    {snip.description}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span className="font-mono">
                      {snip.language} · {snip.category}
                    </span>
                    <span>{formatRelativeDate(snip.lastUsed)}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Detail / Editor */}
          {activeSnippet && (
            <div className="lg:col-span-2 min-w-0 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] flex flex-col overflow-hidden">
              <div className="border-b border-[var(--border-neutral)] p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base font-semibold text-[var(--text-primary)]">
                      {activeSnippet.title}
                    </h2>
                    <Badge variant="brand">{activeSnippet.language}</Badge>
                    <Badge variant="neutral">{activeSnippet.category}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {activeSnippet.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {activeSnippet.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded bg-[var(--bg-secondary)] px-2 py-0.5 text-[11px] text-[var(--text-secondary)]"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Toggle favorite"
                    onClick={() => toggleSnippetFavorite(activeSnippet.id)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-neutral)] text-[var(--text-secondary)] hover:bg-[var(--bg-tinted)] cursor-pointer"
                  >
                    <Star
                      className={`h-3.5 w-3.5 ${
                        activeSnippet.favorite
                          ? "text-[var(--status-warning)] fill-current"
                          : ""
                      }`}
                    />
                  </button>
                  <Button
                    size="sm"
                    variant="outline"
                    icon={<Copy className="h-3.5 w-3.5" />}
                    onClick={() => {
                      navigator.clipboard?.writeText(activeSnippet.code);
                      toast({ title: "Code copied to clipboard" });
                    }}
                  >
                    Copy
                  </Button>
                  {!editing ? (
                    <Button
                      size="sm"
                      variant="outline"
                      icon={<Edit3 className="h-3.5 w-3.5" />}
                      onClick={startEdit}
                    >
                      Edit
                    </Button>
                  ) : (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<X className="h-3.5 w-3.5" />}
                        onClick={() => setEditing(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        variant="primary"
                        icon={<Save className="h-3.5 w-3.5" />}
                        onClick={saveEdit}
                      >
                        Save
                      </Button>
                    </>
                  )}
                  <button
                    type="button"
                    aria-label="Delete snippet"
                    onClick={() => {
                      deleteSnippet(activeSnippet.id);
                      toast({ title: "Snippet deleted" });
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-neutral)] text-[var(--status-error)] hover:bg-[var(--status-error-bg)] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="px-4 pt-2">
                <Tabs
                  activeTab={detailTab}
                  onChange={setDetailTab}
                  tabs={[
                    { id: "code", label: "Source Code" },
                    {
                      id: "versions",
                      label: "Version History",
                      count: activeSnippet.versions.length,
                      icon: <History className="h-3.5 w-3.5" />,
                    },
                  ]}
                />
              </div>

              <div className="p-4 flex-1">
                {detailTab === "code" ? (
                  editing ? (
                    <div className="space-y-3">
                      <Input
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Description"
                      />
                      <Textarea
                        rows={16}
                        value={editCode}
                        onChange={(e) => setEditCode(e.target.value)}
                        className="font-mono text-xs leading-relaxed"
                      />
                    </div>
                  ) : (
                    <div className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] overflow-x-auto">
                      <table className="w-full font-mono text-xs leading-relaxed border-collapse">
                        <tbody>
                          {activeSnippet.code.split("\n").map((line, idx) => (
                            <tr key={idx} className="hover:bg-[var(--bg-tinted)]">
                              <td className="select-none px-3 py-0.5 text-right text-[var(--text-muted)] border-r border-[var(--border-neutral)] w-10">
                                {idx + 1}
                              </td>
                              <td className="px-3 py-0.5 whitespace-pre text-[var(--text-primary)]">
                                {line || " "}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )
                ) : (
                  <div className="space-y-2.5">
                    {activeSnippet.versions.map((v) => (
                      <div
                        key={v.version}
                        className="rounded-md border border-[var(--border-neutral)] p-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-mono font-semibold text-[var(--brand-accent-text)]">
                            {v.version}
                          </span>
                          <span className="ml-2 text-[var(--text-primary)]">
                            {v.note}
                          </span>
                        </div>
                        <span className="text-[var(--text-muted)]">{v.date}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Create Snippet Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Save New Code Snippet"
        maxWidth="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="create-snippet-form">
              Save Snippet
            </Button>
          </>
        }
      >
        <form id="create-snippet-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Rate Limiter Middleware"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Language
              </label>
              <Select
                className="w-full"
                value={language}
                onChange={(e) => setLanguage(e.target.value as CodeSnippet["language"])}
              >
                <option value="TypeScript">TypeScript</option>
                <option value="TSX">TSX</option>
                <option value="SQL">SQL</option>
                <option value="Bash">Bash</option>
                <option value="Python">Python</option>
                <option value="CSS">CSS</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Category
              </label>
              <Select
                className="w-full"
                value={category}
                onChange={(e) => setCategory(e.target.value as CodeSnippet["category"])}
              >
                <option value="API">API</option>
                <option value="Auth">Auth</option>
                <option value="UI">UI</option>
                <option value="Database">Database</option>
                <option value="DevOps">DevOps</option>
                <option value="Testing">Testing</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Tags
              </label>
              <Input value={tags} onChange={(e) => setTags(e.target.value)} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Description
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What problem does this snippet solve?"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Code *
            </label>
            <Textarea
              required
              rows={8}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="font-mono text-xs"
              placeholder="// Paste or write your code..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
