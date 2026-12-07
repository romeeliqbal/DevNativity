"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Connection,
  type Edge,
  type Node,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Plus,
  Play,
  Save,
  Copy,
  Search,
  GitBranch,
  FileText,
  Trash2,
  CheckSquare,
  Square,
  GitFork,
} from "lucide-react";
import { useWorkspace } from "@/context/WorkspaceContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { WorkflowNodeCard } from "@/components/workflows/WorkflowNodeCard";
import { Workflow, WorkflowNodeData, WorkflowNodeRecord } from "@/types/devflow";
import { formatRelativeDate } from "@/lib/utils";

const nodeTypes = { workflowNode: WorkflowNodeCard };

export default function WorkflowsPage() {
  const { workflows, saveWorkflow, createWorkflow, duplicateWorkflow } = useWorkspace();
  const { toast } = useToast();

  const [selectedId, setSelectedId] = useState<string>(workflows[0]?.id || "");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // Natural language generator modal
  const [nlModalOpen, setNlModalOpen] = useState(false);
  const [nlName, setNlName] = useState("");
  const [nlPrompt, setNlPrompt] = useState(
    "1. Gather client requirements and confirm scope\n2. Design database schema and API endpoints\n3. Build responsive frontend UI\n4. Run Playwright QA and regression tests\n5. Deploy to Vercel production and deliver handoff docs"
  );

  // New checklist item input
  const [newCheckItem, setNewCheckItem] = useState("");

  const activeWorkflow = useMemo(
    () => workflows.find((w) => w.id === selectedId) || workflows[0],
    [workflows, selectedId]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState<Node>(
    (activeWorkflow?.nodes as unknown as Node[]) || []
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(
    (activeWorkflow?.edges as unknown as Edge[]) || []
  );

  useEffect(() => {
    if (!activeWorkflow) return;
    setNodes(activeWorkflow.nodes as unknown as Node[]);
    setEdges(activeWorkflow.edges as unknown as Edge[]);
    setSelectedNodeId(activeWorkflow.nodes[0]?.id || null);
  }, [activeWorkflow?.id, setNodes, setEdges]);

  const filteredWorkflows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workflows.filter((w) => {
      if (categoryFilter !== "All" && w.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        w.name.toLowerCase().includes(q) ||
        w.description.toLowerCase().includes(q)
      );
    });
  }, [workflows, search, categoryFilter]);

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge({ ...params, id: `e-${Date.now()}` }, eds));
    },
    [setEdges]
  );

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const updateSelectedNodeData = (patch: Partial<WorkflowNodeData>) => {
    if (!selectedNodeId) return;
    setNodes((nds) =>
      nds.map((n) =>
        n.id === selectedNodeId
          ? { ...n, data: { ...n.data, ...patch } }
          : n
      )
    );
  };

  const handleAddStep = (stepType: WorkflowNodeData["stepType"] = "process") => {
    const lastNode = nodes[nodes.length - 1];
    const newId = `node-${Date.now()}`;
    const newNode: Node = {
      id: newId,
      type: "workflowNode",
      position: {
        x: lastNode ? lastNode.position.x + 280 : 60,
        y: lastNode ? lastNode.position.y + (stepType === "condition" ? 90 : 0) : 120,
      },
      data: {
        title:
          stepType === "condition"
            ? `${nodes.length + 1}. Conditional Check`
            : `${nodes.length + 1}. New Step`,
        description: "Describe the engineering task or verification gate.",
        stepType,
        status: "idle",
        estimatedTime: "1h",
        checklist: [{ id: `chk-${Date.now()}`, label: "Define acceptance check", done: false }],
      } satisfies WorkflowNodeData,
    };

    setNodes((nds) => [...nds, newNode]);
    if (lastNode) {
      setEdges((eds) => [
        ...eds,
        {
          id: `e-${lastNode.id}-${newId}`,
          source: lastNode.id,
          target: newId,
          label: stepType === "condition" ? "Branch" : undefined,
        },
      ]);
    }
    setSelectedNodeId(newId);
    toast({ title: "Step added to canvas" });
  };

  const handleDeleteSelectedNode = () => {
    if (!selectedNodeId) return;
    setNodes((nds) => nds.filter((n) => n.id !== selectedNodeId));
    setEdges((eds) =>
      eds.filter((e) => e.source !== selectedNodeId && e.target !== selectedNodeId)
    );
    setSelectedNodeId(null);
  };

  const handleSave = () => {
    if (!activeWorkflow) return;
    const updated: Workflow = {
      ...activeWorkflow,
      nodes: nodes as unknown as WorkflowNodeRecord[],
      edges: edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: typeof e.label === "string" ? e.label : undefined,
      })),
    };
    saveWorkflow(updated);
    toast({ title: "Workflow saved", description: activeWorkflow.name });
  };

  const handleDuplicate = () => {
    if (!activeWorkflow) return;
    const copy = duplicateWorkflow(activeWorkflow.id);
    if (copy) {
      setSelectedId(copy.id);
      toast({ title: "Workflow duplicated", description: copy.name });
    }
  };

  const handleExecute = () => {
    if (!activeWorkflow || nodes.length === 0 || isExecuting) return;
    setIsExecuting(true);
    toast({
      title: "Executing workflow",
      description: `Running ${nodes.length} steps in ${activeWorkflow.name}`,
      type: "info",
    });

    // Reset all to idle
    setNodes((nds) =>
      nds.map((n) => ({ ...n, data: { ...n.data, status: "idle" } }))
    );

    nodes.forEach((node, index) => {
      setTimeout(() => {
        setNodes((nds) =>
          nds.map((n) => {
            if (n.id === node.id) {
              return { ...n, data: { ...n.data, status: "running" } };
            }
            const prevIdx = nds.findIndex((item) => item.id === n.id);
            if (prevIdx < index) {
              return { ...n, data: { ...n.data, status: "completed" } };
            }
            return n;
          })
        );
      }, index * 550);
    });

    setTimeout(() => {
      setNodes((nds) =>
        nds.map((n) => ({ ...n, data: { ...n.data, status: "completed" } }))
      );
      saveWorkflow({
        ...activeWorkflow,
        lastExecuted: new Date().toISOString(),
        executionCount: activeWorkflow.executionCount + 1,
        nodes: nodes.map((n) => ({
          ...(n as unknown as WorkflowNodeRecord),
          data: { ...(n.data as unknown as WorkflowNodeData), status: "completed" },
        })),
        edges: edges.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          label: typeof e.label === "string" ? e.label : undefined,
        })),
      });
      setIsExecuting(false);
      toast({ title: "Workflow execution completed" });
    }, nodes.length * 550 + 250);
  };

  const handleGenerateFromText = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = nlPrompt
      .split(/\n+/)
      .map((l) => l.replace(/^\d+[\.\)]\s*/, "").trim())
      .filter(Boolean);

    if (lines.length === 0) return;

    const generatedNodes: WorkflowNodeRecord[] = lines.map((line, i) => ({
      id: `gen-${Date.now()}-${i}`,
      type: "workflowNode",
      position: { x: 40 + i * 280, y: i % 2 === 0 ? 110 : 180 },
      data: {
        title: `${i + 1}. ${line.slice(0, 42)}`,
        description: line,
        stepType:
          i === 0
            ? "trigger"
            : i === lines.length - 1
            ? "delivery"
            : line.toLowerCase().includes("test") || line.toLowerCase().includes("qa")
            ? "condition"
            : "process",
        status: "idle",
        estimatedTime: "1h",
        checklist: [
          {
            id: `gchk-${Date.now()}-${i}`,
            label: `Complete ${line.slice(0, 28)}`,
            done: false,
          },
        ],
      },
    }));

    const generatedEdges = generatedNodes.slice(0, -1).map((n, i) => ({
      id: `ge-${i}`,
      source: n.id,
      target: generatedNodes[i + 1].id,
    }));

    const created = createWorkflow({
      name: nlName.trim() || "Custom Generated Workflow",
      description: `Generated from ${lines.length}-step process specification.`,
      category: "Custom",
      status: "Active",
      executionCount: 0,
      nodes: generatedNodes,
      edges: generatedEdges,
    });

    setSelectedId(created.id);
    setNlModalOpen(false);
    setNlName("");
    toast({
      title: "Workflow generated",
      description: `Created ${generatedNodes.length} connected steps`,
    });
  };

  const selectedData = selectedNode?.data as unknown as WorkflowNodeData | undefined;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workflow Builder"
        description="Design repeatable freelance delivery pipelines with visual nodes, checklists, and branches."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={<FileText className="h-3.5 w-3.5" />}
              onClick={() => setNlModalOpen(true)}
            >
              Generate from Text
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="h-3.5 w-3.5" />}
              onClick={() => {
                const created = createWorkflow({
                  name: "Untitled Delivery Workflow",
                  description: "Custom engineering workflow",
                  category: "Custom",
                  status: "Draft",
                  executionCount: 0,
                  nodes: [
                    {
                      id: `n-${Date.now()}`,
                      type: "workflowNode",
                      position: { x: 80, y: 120 },
                      data: {
                        title: "1. Client Kickoff",
                        description: "Gather requirements and initialize repo.",
                        stepType: "trigger",
                        status: "idle",
                        estimatedTime: "45m",
                        checklist: [],
                      },
                    },
                  ],
                  edges: [],
                });
                setSelectedId(created.id);
                toast({ title: "New workflow created" });
              }}
            >
              Create Workflow
            </Button>
          </>
        }
      />

      {/* Workflow Selector + Filters */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-start">
        {/* Left List: Saved Workflows & Templates */}
        <aside className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] flex flex-col max-h-[300px] lg:h-[584px] lg:max-h-[584px]">
          <div className="p-3 border-b border-[var(--border-neutral)] space-y-2">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter workflows..."
                className="pl-8 h-8 text-xs"
              />
            </div>
            <Select
              aria-label="Filter workflow category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full h-8 text-xs"
            >
              <option value="All">All Categories</option>
              <option value="Full-Stack">Full-Stack</option>
              <option value="Frontend">Frontend</option>
              <option value="QA & Delivery">QA & Delivery</option>
              <option value="Custom">Custom</option>
            </Select>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[var(--border-neutral)]">
            {filteredWorkflows.map((wf) => {
              const active = wf.id === activeWorkflow?.id;
              return (
                <button
                  key={wf.id}
                  type="button"
                  onClick={() => setSelectedId(wf.id)}
                  className={`w-full text-left p-3 transition-colors cursor-pointer ${
                    active ? "bg-[var(--bg-tinted)]" : "hover:bg-[var(--bg-main)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                      {wf.name}
                    </span>
                    {wf.isTemplate && <Badge variant="neutral">Template</Badge>}
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-secondary)] line-clamp-1">
                    {wf.nodes.length} steps · {wf.executionCount} runs
                  </p>
                  {wf.lastExecuted && (
                    <p className="mt-0.5 text-[10px] text-[var(--text-muted)]">
                      Last run {formatRelativeDate(wf.lastExecuted)}
                    </p>
                  )}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Main Editor Area */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          {/* Toolbar */}
          <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <GitBranch className="h-4 w-4 text-[var(--brand-accent-text)] shrink-0" />
              <span className="text-sm font-semibold text-[var(--text-primary)] truncate">
                {activeWorkflow?.name}
              </span>
              <Badge variant="brand">{activeWorkflow?.status}</Badge>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                icon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => handleAddStep("process")}
              >
                Add Step
              </Button>
              <Button
                size="sm"
                variant="outline"
                icon={<GitFork className="h-3.5 w-3.5" />}
                onClick={() => handleAddStep("condition")}
              >
                Branch
              </Button>
              <Button
                size="sm"
                variant="outline"
                icon={<Copy className="h-3.5 w-3.5" />}
                onClick={handleDuplicate}
              >
                Duplicate
              </Button>
              <Button
                size="sm"
                variant="outline"
                icon={<Save className="h-3.5 w-3.5" />}
                onClick={handleSave}
              >
                Save
              </Button>
              <Button
                size="sm"
                variant="primary"
                loading={isExecuting}
                icon={<Play className="h-3.5 w-3.5" />}
                onClick={handleExecute}
              >
                Execute
              </Button>
            </div>
          </div>

          {/* Canvas + Node Inspector */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="xl:col-span-2 h-[440px] sm:h-[520px] rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] overflow-hidden">
              <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onNodeClick={(_, node) => setSelectedNodeId(node.id)}
                fitView
                fitViewOptions={{ padding: 0.18 }}
                minZoom={0.4}
                maxZoom={1.5}
              >
                <Background gap={18} size={1} color="var(--border-neutral)" />
                <Controls showInteractive={false} />
                <MiniMap zoomable pannable />
              </ReactFlow>
            </div>

            {/* Step Inspector Panel */}
            <div className="rounded-lg border border-[var(--border-neutral)] bg-[var(--bg-surface)] p-4 flex flex-col justify-between xl:h-[520px] overflow-y-auto">
              {selectedNode && selectedData ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Step Inspector
                    </h3>
                    <button
                      type="button"
                      onClick={handleDeleteSelectedNode}
                      aria-label="Delete selected step"
                      className="rounded p-1 text-[var(--status-error)] hover:bg-[var(--status-error-bg)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Step Title
                    </label>
                    <Input
                      value={selectedData.title}
                      onChange={(e) => updateSelectedNodeData({ title: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                      Description
                    </label>
                    <Textarea
                      rows={2}
                      value={selectedData.description}
                      onChange={(e) =>
                        updateSelectedNodeData({ description: e.target.value })
                      }
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                        Type
                      </label>
                      <Select
                        className="w-full"
                        value={selectedData.stepType}
                        onChange={(e) =>
                          updateSelectedNodeData({
                            stepType: e.target.value as WorkflowNodeData["stepType"],
                          })
                        }
                      >
                        <option value="trigger">Trigger</option>
                        <option value="process">Process</option>
                        <option value="condition">Condition</option>
                        <option value="delivery">Delivery</option>
                      </Select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                        Est. Time
                      </label>
                      <Input
                        value={selectedData.estimatedTime}
                        onChange={(e) =>
                          updateSelectedNodeData({ estimatedTime: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {/* Task Checklist */}
                  <div>
                    <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                      Step Checklist
                    </label>
                    <div className="space-y-1.5 mb-2">
                      {(selectedData.checklist || []).map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            updateSelectedNodeData({
                              checklist: selectedData.checklist.map((c) =>
                                c.id === item.id ? { ...c, done: !c.done } : c
                              ),
                            })
                          }
                          className="w-full flex items-center gap-2 rounded border border-[var(--border-neutral)] px-2.5 py-1.5 text-left text-xs hover:bg-[var(--bg-tinted)] cursor-pointer"
                        >
                          {item.done ? (
                            <CheckSquare className="h-3.5 w-3.5 text-[var(--status-success)] shrink-0" />
                          ) : (
                            <Square className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                          )}
                          <span
                            className={
                              item.done
                                ? "line-through text-[var(--text-muted)]"
                                : "text-[var(--text-primary)]"
                            }
                          >
                            {item.label}
                          </span>
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-1.5">
                      <Input
                        value={newCheckItem}
                        onChange={(e) => setNewCheckItem(e.target.value)}
                        placeholder="Add checklist item..."
                        className="h-8 text-xs"
                      />
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          if (!newCheckItem.trim()) return;
                          updateSelectedNodeData({
                            checklist: [
                              ...(selectedData.checklist || []),
                              {
                                id: `chk-${Date.now()}`,
                                label: newCheckItem.trim(),
                                done: false,
                              },
                            ],
                          });
                          setNewCheckItem("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-xs text-[var(--text-muted)]">
                  Select a workflow node on the canvas to inspect and edit its checklist.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Natural Language Workflow Generator Modal */}
      <Modal
        open={nlModalOpen}
        onClose={() => setNlModalOpen(false)}
        title="Generate Workflow from Process Description"
        description="Describe your development steps in plain language and convert them into connected workflow nodes."
        footer={
          <>
            <Button variant="ghost" onClick={() => setNlModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="nl-workflow-form">
              Generate Nodes
            </Button>
          </>
        }
      >
        <form id="nl-workflow-form" onSubmit={handleGenerateFromText} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Workflow Name
            </label>
            <Input
              value={nlName}
              onChange={(e) => setNlName(e.target.value)}
              placeholder="e.g. Next.js Client Launch Pipeline"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Process Steps (one step per line)
            </label>
            <Textarea
              rows={6}
              value={nlPrompt}
              onChange={(e) => setNlPrompt(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}
