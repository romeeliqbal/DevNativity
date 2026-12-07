"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Folder,
  Star,
  Trash2,
  Save,
  BookOpen,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { KnowledgeNote } from "@/types/devflow";
import { formatRelativeDate } from "@/lib/utils";

const FOLDERS: ("All" | KnowledgeNote["folder"])[] = [
  "All",
  "Architecture",
  "Bug Solutions",
  "CLI & Commands",
  "Client Playbooks",
  "Code Explanations",
];

export default function KnowledgeBasePage() {
  const { notes, addNote, updateNote, deleteNote, toggleNoteFavorite } =
    useWorkspace();
  const { toast } = useToast();

  const [folder, setFolder] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [onlyFav, setOnlyFav] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(notes[0]?.id || "");
  const [createOpen, setCreateOpen] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newFolder, setNewFolder] =
    useState<KnowledgeNote["folder"]>("Architecture");
  const [newTags, setNewTags] = useState("Next.js, Notes");
  const [newContent, setNewContent] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (onlyFav && !n.favorite) return false;
      if (folder !== "All" && n.folder !== folder) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, folder, search, onlyFav]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedId) || filtered[0] || null,
    [notes, selectedId, filtered]
  );

  const [draftTitle, setDraftTitle] = useState(activeNote?.title || "");
  const [draftContent, setDraftContent] = useState(activeNote?.content || "");

  const selectNote = (note: KnowledgeNote) => {
    setSelectedId(note.id);
    setDraftTitle(note.title);
    setDraftContent(note.content);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const created = addNote({
      title: newTitle.trim(),
      folder: newFolder,
      tags: newTags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      favorite: false,
      content: newContent.trim() || `# ${newTitle.trim()}\n\nWrite your engineering notes here.`,
    });
    selectNote(created);
    setNewTitle("");
    setNewContent("");
    setCreateOpen(false);
    toast({ title: "Note created" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Base"
        description="Organize technical decisions, bug fixes, CLI commands, and client delivery playbooks."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setCreateOpen(true)}
          >
            New Note
          </Button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Folders & Search */}
        <aside className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-3 space-y-4 h-fit">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="pl-8 h-8 text-xs"
            />
          </div>

          <div className="space-y-0.5">
            <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Folders
            </p>
            {FOLDERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFolder(f)}
                className={`w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs font-medium cursor-pointer ${
                  folder === f
                    ? "bg-[#32174D] text-white"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-tinted)]"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Folder className="h-3.5 w-3.5" />
                  {f}
                </span>
                <span className="text-[11px] opacity-80">
                  {f === "All"
                    ? notes.length
                    : notes.filter((n) => n.folder === f).length}
                </span>
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant={onlyFav ? "primary" : "outline"}
            className="w-full"
            icon={<Star className={`h-3.5 w-3.5 ${onlyFav ? "fill-current" : ""}`} />}
            onClick={() => setOnlyFav((v) => !v)}
          >
            Starred Notes
          </Button>
        </aside>

        {/* Note List + Editor */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] divide-y divide-[var(--border-neutral)] max-h-[280px] md:max-h-[640px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                No notes match this filter.
              </div>
            ) : (
              filtered.map((note) => {
                const active = activeNote?.id === note.id;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => selectNote(note)}
                    className={`w-full text-left p-3.5 transition-colors cursor-pointer ${
                      active ? "bg-[var(--bg-tinted)]" : "hover:bg-[var(--bg-main)]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold text-[var(--text-primary)] line-clamp-1">
                        {note.title}
                      </p>
                      {note.favorite && (
                        <Star className="h-3.5 w-3.5 text-[var(--status-warning)] fill-current shrink-0" />
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {note.folder} · {formatRelativeDate(note.updatedAt)}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          <div className="md:col-span-2 rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4 flex flex-col gap-3">
            {activeNote ? (
              <>
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-neutral)]">
                  <div className="flex items-center gap-2">
                    <Badge variant="brand">{activeNote.folder}</Badge>
                    {activeNote.tags.map((t) => (
                      <Badge key={t} variant="neutral">
                        #{t}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label="Favorite note"
                      onClick={() => toggleNoteFavorite(activeNote.id)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-neutral)] text-[var(--text-secondary)] hover:bg-[var(--bg-tinted)] cursor-pointer"
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          activeNote.favorite
                            ? "text-[var(--status-warning)] fill-current"
                            : ""
                        }`}
                      />
                    </button>
                    <Button
                      size="sm"
                      variant="primary"
                      icon={<Save className="h-3.5 w-3.5" />}
                      onClick={() => {
                        updateNote(activeNote.id, {
                          title: draftTitle || activeNote.title,
                          content: draftContent,
                        });
                        toast({ title: "Note saved" });
                      }}
                    >
                      Save
                    </Button>
                    <button
                      type="button"
                      aria-label="Delete note"
                      onClick={() => {
                        deleteNote(activeNote.id);
                        toast({ title: "Note deleted" });
                      }}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-neutral)] text-[var(--status-error)] hover:bg-[var(--status-error-bg)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <Input
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  className="font-semibold text-sm"
                />
                <Textarea
                  rows={18}
                  value={draftContent}
                  onChange={(e) => setDraftContent(e.target.value)}
                  className="font-mono text-xs leading-relaxed flex-1"
                />
              </>
            ) : (
              <div className="py-20 text-center text-xs text-[var(--text-muted)]">
                <BookOpen className="h-6 w-6 mx-auto mb-2 opacity-60" />
                Select or create a note to start writing.
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Knowledge Note"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="create-note-form">
              Create Note
            </Button>
          </>
        }
      >
        <form id="create-note-form" onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Note Title *
            </label>
            <Input
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Cloudflare Workers KV Caching Pattern"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Folder
              </label>
              <Select
                className="w-full"
                value={newFolder}
                onChange={(e) =>
                  setNewFolder(e.target.value as KnowledgeNote["folder"])
                }
              >
                <option value="Architecture">Architecture</option>
                <option value="Bug Solutions">Bug Solutions</option>
                <option value="CLI & Commands">CLI & Commands</option>
                <option value="Client Playbooks">Client Playbooks</option>
                <option value="Code Explanations">Code Explanations</option>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Tags
              </label>
              <Input
                value={newTags}
                onChange={(e) => setNewTags(e.target.value)}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Content (Markdown)
            </label>
            <Textarea
              rows={7}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              className="font-mono text-xs"
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
