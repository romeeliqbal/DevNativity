"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AutomationRule,
  BugReport,
  Client,
  CodeSnippet,
  DeploymentRecord,
  GitHubRepo,
  KnowledgeNote,
  NotificationItem,
  PlaywrightScript,
  Project,
  ProjectTask,
  TestCase,
  Workflow,
} from "@/types/devflow";
import {
  INITIAL_AUTOMATIONS,
  INITIAL_BUGS,
  INITIAL_CLIENTS,
  INITIAL_DEPLOYMENTS,
  INITIAL_NOTES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLAYWRIGHT_SCRIPTS,
  INITIAL_PROJECTS,
  INITIAL_REPOS,
  INITIAL_SNIPPETS,
  INITIAL_TEST_CASES,
  INITIAL_WORKFLOWS,
} from "@/lib/mock-data";

interface WorkspaceState {
  projects: Project[];
  workflows: Workflow[];
  snippets: CodeSnippet[];
  notes: KnowledgeNote[];
  testCases: TestCase[];
  bugs: BugReport[];
  playwrightScripts: PlaywrightScript[];
  repos: GitHubRepo[];
  deployments: DeploymentRecord[];
  automations: AutomationRule[];
  clients: Client[];
  notifications: NotificationItem[];
  githubConnected: boolean;
}

interface WorkspaceContextValue extends WorkspaceState {
  addProject: (p: Omit<Project, "id" | "lastModified" | "activity">) => Project;
  updateProject: (id: string, patch: Partial<Project>) => void;
  toggleProjectTask: (projectId: string, taskId: string) => void;
  addProjectTask: (projectId: string, task: Omit<ProjectTask, "id">) => void;

  saveWorkflow: (wf: Workflow) => void;
  createWorkflow: (wf: Omit<Workflow, "id">) => Workflow;
  duplicateWorkflow: (id: string) => Workflow | null;
  deleteWorkflow: (id: string) => void;

  addSnippet: (s: Omit<CodeSnippet, "id" | "lastUsed" | "versions">) => CodeSnippet;
  updateSnippet: (id: string, patch: Partial<CodeSnippet>, versionNote?: string) => void;
  deleteSnippet: (id: string) => void;
  toggleSnippetFavorite: (id: string) => void;

  addNote: (n: Omit<KnowledgeNote, "id" | "updatedAt">) => KnowledgeNote;
  updateNote: (id: string, patch: Partial<KnowledgeNote>) => void;
  deleteNote: (id: string) => void;
  toggleNoteFavorite: (id: string) => void;

  addTestCase: (tc: Omit<TestCase, "id">) => void;
  runTestCase: (id: string) => void;
  addBug: (b: Omit<BugReport, "id" | "reportedAt">) => void;
  updateBugStatus: (id: string, status: BugReport["status"]) => void;

  setGithubConnected: (connected: boolean) => void;
  mapRepoToProject: (repoId: string, projectId: string) => void;
  triggerDeployment: (projectId: string, environment: DeploymentRecord["environment"]) => void;

  toggleAutomation: (id: string) => void;
  addAutomation: (a: Omit<AutomationRule, "id" | "lastRun" | "runCount" | "lastStatus">) => void;

  addClient: (c: Omit<Client, "id" | "revisions" | "feedback">) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = "devflow-workspace-v1";

const DEFAULT_STATE: WorkspaceState = {
  projects: INITIAL_PROJECTS,
  workflows: INITIAL_WORKFLOWS,
  snippets: INITIAL_SNIPPETS,
  notes: INITIAL_NOTES,
  testCases: INITIAL_TEST_CASES,
  bugs: INITIAL_BUGS,
  playwrightScripts: INITIAL_PLAYWRIGHT_SCRIPTS,
  repos: INITIAL_REPOS,
  deployments: INITIAL_DEPLOYMENTS,
  automations: INITIAL_AUTOMATIONS,
  clients: INITIAL_CLIENTS,
  notifications: INITIAL_NOTIFICATIONS,
  githubConnected: true,
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used within WorkspaceProvider");
  return ctx;
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(DEFAULT_STATE);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
        setState((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const addProject: WorkspaceContextValue["addProject"] = (p) => {
    const newProject: Project = {
      ...p,
      id: `proj-${Date.now()}`,
      lastModified: new Date().toISOString(),
      activity: [
        {
          id: `act-${Date.now()}`,
          action: "Project created",
          detail: `${p.name} initialized for ${p.clientName}`,
          timestamp: new Date().toISOString(),
        },
      ],
    };
    setState((prev) => ({ ...prev, projects: [newProject, ...prev.projects] }));
    return newProject;
  };

  const updateProject: WorkspaceContextValue["updateProject"] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === id ? { ...p, ...patch, lastModified: new Date().toISOString() } : p
      ),
    }));
  };

  const toggleProjectTask: WorkspaceContextValue["toggleProjectTask"] = (projectId, taskId) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const tasks = p.tasks.map((t) => {
          if (t.id !== taskId) return t;
          const nextStatus: ProjectTask["status"] =
            t.status === "Done" ? "Todo" : t.status === "Todo" ? "In Progress" : "Done";
          return { ...t, status: nextStatus };
        });
        const doneCount = tasks.filter((t) => t.status === "Done").length;
        const progress = tasks.length > 0 ? Math.round((doneCount / tasks.length) * 100) : p.progress;
        return { ...p, tasks, progress, lastModified: new Date().toISOString() };
      }),
    }));
  };

  const addProjectTask: WorkspaceContextValue["addProjectTask"] = (projectId, task) => {
    const newTask: ProjectTask = { ...task, id: `task-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: [...p.tasks, newTask],
              lastModified: new Date().toISOString(),
            }
          : p
      ),
    }));
  };

  const saveWorkflow: WorkspaceContextValue["saveWorkflow"] = (wf) => {
    setState((prev) => ({
      ...prev,
      workflows: prev.workflows.map((w) => (w.id === wf.id ? wf : w)),
    }));
  };

  const createWorkflow: WorkspaceContextValue["createWorkflow"] = (wf) => {
    const created: Workflow = { ...wf, id: `wf-${Date.now()}` };
    setState((prev) => ({ ...prev, workflows: [created, ...prev.workflows] }));
    return created;
  };

  const duplicateWorkflow: WorkspaceContextValue["duplicateWorkflow"] = (id) => {
    const source = state.workflows.find((w) => w.id === id);
    if (!source) return null;
    const copy: Workflow = {
      ...source,
      id: `wf-${Date.now()}`,
      name: `${source.name} (Copy)`,
      executionCount: 0,
      isTemplate: false,
      status: "Draft",
    };
    setState((prev) => ({ ...prev, workflows: [copy, ...prev.workflows] }));
    return copy;
  };

  const deleteWorkflow: WorkspaceContextValue["deleteWorkflow"] = (id) => {
    setState((prev) => ({
      ...prev,
      workflows: prev.workflows.filter((w) => w.id !== id),
    }));
  };

  const addSnippet: WorkspaceContextValue["addSnippet"] = (s) => {
    const now = new Date().toISOString();
    const created: CodeSnippet = {
      ...s,
      id: `snip-${Date.now()}`,
      lastUsed: now,
      versions: [
        {
          version: "v1.0",
          date: now.slice(0, 10),
          note: "Initial snippet",
          code: s.code,
        },
      ],
    };
    setState((prev) => ({ ...prev, snippets: [created, ...prev.snippets] }));
    return created;
  };

  const updateSnippet: WorkspaceContextValue["updateSnippet"] = (id, patch, versionNote) => {
    setState((prev) => ({
      ...prev,
      snippets: prev.snippets.map((s) => {
        if (s.id !== id) return s;
        const nextVersions =
          patch.code && patch.code !== s.code
            ? [
                {
                  version: `v1.${s.versions.length}`,
                  date: new Date().toISOString().slice(0, 10),
                  note: versionNote || "Updated snippet code",
                  code: patch.code,
                },
                ...s.versions,
              ]
            : s.versions;
        return {
          ...s,
          ...patch,
          lastUsed: new Date().toISOString(),
          versions: nextVersions,
        };
      }),
    }));
  };

  const deleteSnippet: WorkspaceContextValue["deleteSnippet"] = (id) => {
    setState((prev) => ({
      ...prev,
      snippets: prev.snippets.filter((s) => s.id !== id),
    }));
  };

  const toggleSnippetFavorite: WorkspaceContextValue["toggleSnippetFavorite"] = (id) => {
    setState((prev) => ({
      ...prev,
      snippets: prev.snippets.map((s) => (s.id === id ? { ...s, favorite: !s.favorite } : s)),
    }));
  };

  const addNote: WorkspaceContextValue["addNote"] = (n) => {
    const created: KnowledgeNote = {
      ...n,
      id: `note-${Date.now()}`,
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, notes: [created, ...prev.notes] }));
    return created;
  };

  const updateNote: WorkspaceContextValue["updateNote"] = (id, patch) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      ),
    }));
  };

  const deleteNote: WorkspaceContextValue["deleteNote"] = (id) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  };

  const toggleNoteFavorite: WorkspaceContextValue["toggleNoteFavorite"] = (id) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === id ? { ...n, favorite: !n.favorite } : n)),
    }));
  };

  const addTestCase: WorkspaceContextValue["addTestCase"] = (tc) => {
    setState((prev) => ({
      ...prev,
      testCases: [{ ...tc, id: `tc-${Date.now()}` }, ...prev.testCases],
    }));
  };

  const runTestCase: WorkspaceContextValue["runTestCase"] = (id) => {
    setState((prev) => ({
      ...prev,
      testCases: prev.testCases.map((tc) =>
        tc.id === id ? { ...tc, status: "Running" } : tc
      ),
    }));
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        testCases: prev.testCases.map((tc) =>
          tc.id === id
            ? {
                ...tc,
                status: "Passed",
                lastRun: new Date().toISOString(),
                duration: "1.4s",
              }
            : tc
        ),
      }));
    }, 900);
  };

  const addBug: WorkspaceContextValue["addBug"] = (b) => {
    setState((prev) => ({
      ...prev,
      bugs: [
        { ...b, id: `bug-${Date.now()}`, reportedAt: new Date().toISOString().slice(0, 10) },
        ...prev.bugs,
      ],
    }));
  };

  const updateBugStatus: WorkspaceContextValue["updateBugStatus"] = (id, status) => {
    setState((prev) => ({
      ...prev,
      bugs: prev.bugs.map((b) => (b.id === id ? { ...b, status } : b)),
    }));
  };

  const setGithubConnected: WorkspaceContextValue["setGithubConnected"] = (connected) => {
    setState((prev) => ({ ...prev, githubConnected: connected }));
  };

  const mapRepoToProject: WorkspaceContextValue["mapRepoToProject"] = (repoId, projectId) => {
    const project = state.projects.find((p) => p.id === projectId);
    setState((prev) => ({
      ...prev,
      repos: prev.repos.map((r) =>
        r.id === repoId
          ? { ...r, projectId: project?.id, projectName: project?.name }
          : r
      ),
    }));
  };

  const triggerDeployment: WorkspaceContextValue["triggerDeployment"] = (
    projectId,
    environment
  ) => {
    const project = state.projects.find((p) => p.id === projectId);
    if (!project) return;
    const depId = `dep-${Date.now()}`;
    const newDep: DeploymentRecord = {
      id: depId,
      projectId: project.id,
      projectName: project.name,
      provider: "Vercel",
      environment,
      status: "Building",
      url: project.deploymentUrl || `https://${project.name.toLowerCase().replace(/\s+/g, "-")}.vercel.app`,
      branch: "main",
      commitHash: Math.random().toString(16).slice(2, 9),
      duration: "—",
      timestamp: new Date().toISOString(),
      logs: [
        `[${new Date().toTimeString().slice(0, 8)}] Triggered manual ${environment} deployment`,
        `[${new Date().toTimeString().slice(0, 8)}] Installing dependencies...`,
      ],
    };
    setState((prev) => ({ ...prev, deployments: [newDep, ...prev.deployments] }));
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        deployments: prev.deployments.map((d) =>
          d.id === depId
            ? {
                ...d,
                status: "Ready",
                duration: "34s",
                logs: [
                  ...d.logs,
                  `[${new Date().toTimeString().slice(0, 8)}] Build completed`,
                  `[${new Date().toTimeString().slice(0, 8)}] Live at ${d.url}`,
                ],
              }
            : d
        ),
      }));
    }, 1400);
  };

  const toggleAutomation: WorkspaceContextValue["toggleAutomation"] = (id) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.map((a) =>
        a.id === id ? { ...a, enabled: !a.enabled } : a
      ),
    }));
  };

  const addAutomation: WorkspaceContextValue["addAutomation"] = (a) => {
    const created: AutomationRule = {
      ...a,
      id: `auto-${Date.now()}`,
      lastRun: new Date().toISOString(),
      runCount: 0,
      lastStatus: "Success",
    };
    setState((prev) => ({ ...prev, automations: [created, ...prev.automations] }));
  };

  const addClient: WorkspaceContextValue["addClient"] = (c) => {
    const created: Client = {
      ...c,
      id: `cli-${Date.now()}`,
      revisions: [],
      feedback: [],
    };
    setState((prev) => ({ ...prev, clients: [created, ...prev.clients] }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        ...state,
        addProject,
        updateProject,
        toggleProjectTask,
        addProjectTask,
        saveWorkflow,
        createWorkflow,
        duplicateWorkflow,
        deleteWorkflow,
        addSnippet,
        updateSnippet,
        deleteSnippet,
        toggleSnippetFavorite,
        addNote,
        updateNote,
        deleteNote,
        toggleNoteFavorite,
        addTestCase,
        runTestCase,
        addBug,
        updateBugStatus,
        setGithubConnected,
        mapRepoToProject,
        triggerDeployment,
        toggleAutomation,
        addAutomation,
        addClient,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}
