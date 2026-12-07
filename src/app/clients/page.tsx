"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, Mail, Globe, Star, MessageSquare } from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Drawer } from "@/components/ui/Drawer";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { Client, PlatformSource } from "@/types/devflow";

export default function ClientsPage() {
  const { clients, projects, addClient } = useWorkspace();
  const { toast } = useToast();

  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("All");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [platform, setPlatform] = useState<PlatformSource>("Upwork");
  const [timezone, setTimezone] = useState("EST (UTC-5)");
  const [requirementsSummary, setRequirementsSummary] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (platformFilter !== "All" && c.platform !== platformFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      );
    });
  }, [clients, search, platformFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addClient({
      name: name.trim(),
      company: company.trim() || "Independent",
      email: email.trim() || "client@example.com",
      platform,
      timezone,
      status: "Active",
      totalSpent: "$0",
      requirementsSummary: requirementsSummary.trim() || "Initial discovery scope.",
      deliveryNote: "Standard weekly staging updates.",
    });
    toast({ title: "Client added", description: name.trim() });
    setName("");
    setCompany("");
    setEmail("");
    setRequirementsSummary("");
    setCreateOpen(false);
  };

  const associatedProjects = selectedClient
    ? projects.filter((p) => p.clientId === selectedClient.id)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        description="Manage freelance client relationships, project requirements, revisions, and delivery notes."
        actions={
          <Button
            variant="primary"
            icon={<Plus className="h-4 w-4" />}
            onClick={() => setCreateOpen(true)}
          >
            Add Client
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients or companies..."
            className="pl-8"
          />
        </div>
        <Select
          aria-label="Filter by platform"
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
        >
          <option value="All">All Platforms</option>
          <option value="Upwork">Upwork</option>
          <option value="Fiverr">Fiverr</option>
          <option value="Direct">Direct</option>
        </Select>
      </div>

      {/* Client Directory Table */}
      <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[680px]">
          <thead>
            <tr className="border-b border-[var(--border-neutral)] bg-[var(--bg-main)] text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="py-2.5 px-4">Client</th>
              <th className="py-2.5 px-4">Platform</th>
              <th className="py-2.5 px-4">Status</th>
              <th className="py-2.5 px-4">Projects</th>
              <th className="py-2.5 px-4">Open Revisions</th>
              <th className="py-2.5 px-4">Total Billed</th>
              <th className="py-2.5 px-4 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-neutral)] text-[13px]">
            {filtered.map((client) => {
              const count = projects.filter((p) => p.clientId === client.id).length;
              const openRevs = client.revisions.filter((r) => r.status === "Open").length;
              return (
                <tr
                  key={client.id}
                  onClick={() => setSelectedClient(client)}
                  className="hover:bg-[var(--bg-tinted)] transition-colors cursor-pointer"
                >
                  <td className="py-3 px-4">
                    <p className="font-medium text-[var(--text-primary)]">{client.name}</p>
                    <p className="text-xs text-[var(--text-secondary)]">{client.company}</p>
                  </td>
                  <td className="py-3 px-4">
                    <Badge variant="neutral">{client.platform}</Badge>
                  </td>
                  <td className="py-3 px-4">
                    <Badge
                      variant={client.status === "Active" ? "brand" : "success"}
                      dot
                    >
                      {client.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">{count}</td>
                  <td className="py-3 px-4">
                    {openRevs > 0 ? (
                      <Badge variant="warning">{openRevs} open</Badge>
                    ) : (
                      <span className="text-xs text-[var(--text-muted)]">None</span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                    {client.totalSpent}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClient(client);
                      }}
                    >
                      Inspect
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Client Detail Drawer */}
      <Drawer
        open={Boolean(selectedClient)}
        onClose={() => setSelectedClient(null)}
        title={selectedClient?.name || ""}
        subtitle={
          selectedClient
            ? `${selectedClient.company} · ${selectedClient.platform} · ${selectedClient.timezone}`
            : ""
        }
        width="lg"
      >
        {selectedClient && (
          <div className="space-y-6 text-[13px]">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] p-3.5 text-xs">
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Mail className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {selectedClient.email}
              </div>
              <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                <Globe className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                {selectedClient.timezone}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Project Requirements Summary
              </h3>
              <p className="text-[var(--text-secondary)] leading-relaxed">
                {selectedClient.requirementsSummary}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Associated Projects ({associatedProjects.length})
              </h3>
              <div className="space-y-2">
                {associatedProjects.map((p) => (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    className="flex items-center justify-between rounded-md border border-[var(--border-neutral)] p-3 hover:border-[var(--border-purple)]"
                  >
                    <div>
                      <p className="font-medium text-[var(--text-primary)]">{p.name}</p>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {p.progress}% complete · Due {p.deadline}
                      </p>
                    </div>
                    <Badge variant="brand">{p.status}</Badge>
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Revision Requests
              </h3>
              {selectedClient.revisions.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">No revision requests logged.</p>
              ) : (
                <div className="space-y-2">
                  {selectedClient.revisions.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-md border border-[var(--border-neutral)] p-3 flex items-start justify-between gap-3"
                    >
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{r.note}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          {r.project} · {r.date}
                        </p>
                      </div>
                      <Badge variant={r.status === "Open" ? "warning" : "success"}>
                        {r.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                Feedback History
              </h3>
              {selectedClient.feedback.map((f) => (
                <div
                  key={f.id}
                  className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] p-3"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--status-warning)]">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {f.rating}.0 / 5.0
                    </span>
                    <span className="text-[11px] text-[var(--text-muted)]">{f.date}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] flex items-start gap-2">
                    <MessageSquare className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[var(--text-muted)]" />
                    {f.comment}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-md border border-[var(--border-purple)] bg-[var(--bg-tinted)] p-3.5">
              <p className="text-xs font-semibold text-[var(--brand-accent-text)]">
                Delivery Protocol
              </p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                {selectedClient.deliveryNote}
              </p>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add Client Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Client"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="add-client-form">
              Save Client
            </Button>
          </>
        }
      >
        <form id="add-client-form" onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Client Name *
              </label>
              <Input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Cooper"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Company
              </label>
              <Input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="Acme Corp"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Email
              </label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@acme.io"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                Platform
              </label>
              <Select
                className="w-full"
                value={platform}
                onChange={(e) => setPlatform(e.target.value as PlatformSource)}
              >
                <option value="Upwork">Upwork</option>
                <option value="Fiverr">Fiverr</option>
                <option value="Direct">Direct</option>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Timezone
            </label>
            <Input
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="EST (UTC-5)"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Requirements Summary
            </label>
            <Textarea
              rows={3}
              value={requirementsSummary}
              onChange={(e) => setRequirementsSummary(e.target.value)}
              placeholder="Key goals, tech preferences, and delivery expectations..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
