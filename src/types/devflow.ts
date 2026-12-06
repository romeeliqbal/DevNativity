export type ProjectStatus =
  | "Active"
  | "In Review"
  | "Planning"
  | "Completed"
  | "On Hold";

export type PlatformSource = "Upwork" | "Fiverr" | "Direct";

export interface ProjectTask {
  id: string;
  title: string;
  milestone: string;
  status: "Todo" | "In Progress" | "Done";
  priority: "Low" | "Medium" | "High";
  dueDate: string;
}

export interface ProjectRequirement {
  id: string;
  title: string;
  description: string;
  status: "Approved" | "Pending" | "Revised";
}

export interface ProjectActivity {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}

export interface Project {
  id: string;
  name: string;
  clientId: string;
  clientName: string;
  platform: PlatformSource;
  status: ProjectStatus;
  progress: number;
  deadline: string;
  lastModified: string;
  budget: string;
  techStack: string[];
  description: string;
  repoName?: string;
  deploymentUrl?: string;
  tasks: ProjectTask[];
  requirements: ProjectRequirement[];
  documentation: string;
  files: { id: string; name: string; size: string; type: string; updatedAt: string }[];
  activity: ProjectActivity[];
}

export interface WorkflowChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface WorkflowNodeData {
  title: string;
  description: string;
  stepType: "trigger" | "process" | "condition" | "delivery";
  status: "idle" | "running" | "completed" | "skipped";
  estimatedTime: string;
  checklist: WorkflowChecklistItem[];
  [key: string]: unknown;
}

export interface WorkflowEdgeData {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface WorkflowNodeRecord {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  category: "Full-Stack" | "Frontend" | "API & Backend" | "QA & Delivery" | "Custom";
  status: "Active" | "Draft" | "Archived";
  lastExecuted?: string;
  executionCount: number;
  isTemplate?: boolean;
  nodes: WorkflowNodeRecord[];
  edges: WorkflowEdgeData[];
}

export interface CodeSnippetVersion {
  version: string;
  date: string;
  note: string;
  code: string;
}

export interface CodeSnippet {
  id: string;
  title: string;
  description: string;
  language: "TypeScript" | "TSX" | "SQL" | "Bash" | "Python" | "CSS";
  category: "Auth" | "API" | "UI" | "Database" | "DevOps" | "Testing";
  tags: string[];
  favorite: boolean;
  lastUsed: string;
  projectId?: string;
  code: string;
  versions: CodeSnippetVersion[];
}

export interface KnowledgeNote {
  id: string;
  title: string;
  folder: "Architecture" | "Bug Solutions" | "CLI & Commands" | "Client Playbooks" | "Code Explanations";
  tags: string[];
  favorite: boolean;
  updatedAt: string;
  content: string;
}

export interface TestCase {
  id: string;
  title: string;
  projectId: string;
  projectName: string;
  suite: "Smoke" | "Regression" | "E2E" | "API";
  status: "Passed" | "Failed" | "Pending" | "Running";
  lastRun: string;
  duration: string;
  assignee: string;
}

export interface BugReport {
  id: string;
  title: string;
  projectId: string;
  projectName: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  status: "Open" | "In Progress" | "Resolved";
  reportedAt: string;
  reproSteps: string;
}

export interface PlaywrightScript {
  id: string;
  name: string;
  targetUrl: string;
  lastStatus: "Passed" | "Failed";
  lastRun: string;
  code: string;
}

export interface GitHubRepo {
  id: string;
  name: string;
  owner: string;
  branch: string;
  visibility: "Private" | "Public";
  status: "Synced" | "Behind" | "Error";
  projectId?: string;
  projectName?: string;
  lastCommit: {
    hash: string;
    message: string;
    author: string;
    timestamp: string;
  };
  openPRs: number;
}

export interface DeploymentRecord {
  id: string;
  projectId: string;
  projectName: string;
  provider: "Vercel" | "Cloudflare" | "Railway" | "AWS";
  environment: "Production" | "Preview" | "Staging";
  status: "Ready" | "Building" | "Failed";
  url: string;
  branch: string;
  commitHash: string;
  duration: string;
  timestamp: string;
  logs: string[];
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  trigger: string;
  action: string;
  enabled: boolean;
  lastRun: string;
  runCount: number;
  lastStatus: "Success" | "Skipped";
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  platform: PlatformSource;
  timezone: string;
  status: "Active" | "Completed" | "Lead";
  totalSpent: string;
  requirementsSummary: string;
  revisions: { id: string; project: string; note: string; status: "Open" | "Addressed"; date: string }[];
  feedback: { id: string; rating: number; comment: string; date: string }[];
  deliveryNote: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  type: "info" | "success" | "warning";
}
