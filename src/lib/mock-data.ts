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
  TestCase,
  Workflow,
} from "@/types/devflow";

export const INITIAL_CLIENTS: Client[] = [
  {
    id: "cli-1",
    name: "Marcus Vance",
    company: "Northstar Logistics",
    email: "m.vance@northstarlogistics.io",
    platform: "Upwork",
    timezone: "EST (UTC-5)",
    status: "Active",
    totalSpent: "$14,800",
    requirementsSummary:
      "Multi-tenant freight dispatch portal with role-based access, Stripe invoicing, and live shipment status webhooks.",
    revisions: [
      {
        id: "rev-1",
        project: "Northstar Dispatch Portal",
        note: "Add CSV export for weekly carrier manifests with custom date range.",
        status: "Open",
        date: "2026-12-04",
      },
      {
        id: "rev-2",
        project: "Northstar Dispatch Portal",
        note: "Switch invoice PDF header to new Northstar monochrome mark.",
        status: "Addressed",
        date: "2026-11-28",
      },
    ],
    feedback: [
      {
        id: "fb-1",
        rating: 5,
        comment: "Clean architecture and zero regressions on the webhook handler.",
        date: "2026-11-30",
      },
    ],
    deliveryNote: "Weekly staging builds every Friday 16:00 EST via Vercel preview link.",
  },
  {
    id: "cli-2",
    name: "Elena Rostova",
    company: "Kinetix Studio",
    email: "elena@kinetix.design",
    platform: "Direct",
    timezone: "CET (UTC+1)",
    status: "Active",
    totalSpent: "$9,200",
    requirementsSummary:
      "Headless Shopify storefront with custom configurator, localized Euro/USD pricing, and sub-second page transitions.",
    revisions: [
      {
        id: "rev-3",
        project: "Kinetix Headless Storefront",
        note: "Refine mobile cart drawer sticky checkout button spacing.",
        status: "Open",
        date: "2026-12-05",
      },
    ],
    feedback: [
      {
        id: "fb-2",
        rating: 5,
        comment: "Lighthouse performance jumped from 64 to 98 on mobile.",
        date: "2026-11-22",
      },
    ],
    deliveryNote: "Deliver final repo transfer and Cloudflare Workers env docs on Dec 14.",
  },
  {
    id: "cli-3",
    name: "David Chen",
    company: "FinPulse Analytics",
    email: "dchen@finpulse.co",
    platform: "Fiverr",
    timezone: "PST (UTC-8)",
    status: "Active",
    totalSpent: "$4,650",
    requirementsSummary:
      "SaaS billing & subscription metrics dashboard with PostgreSQL materialized views and scheduled Slack digests.",
    revisions: [],
    feedback: [
      {
        id: "fb-3",
        rating: 5,
        comment: "Fast turnaround on the Drizzle schema migration and test suite.",
        date: "2026-11-19",
      },
    ],
    deliveryNote: "Final milestone acceptance via Fiverr Pro delivery package.",
  },
  {
    id: "cli-4",
    name: "Hannah Lindqvist",
    company: "Nordic HealthTech",
    email: "hannah@nordichealth.se",
    platform: "Upwork",
    timezone: "CET (UTC+1)",
    status: "Completed",
    totalSpent: "$11,400",
    requirementsSummary:
      "HIPAA/GDPR-aligned patient intake portal with encrypted document uploads and audit logging.",
    revisions: [],
    feedback: [
      {
        id: "fb-4",
        rating: 5,
        comment: "Thorough documentation and Playwright E2E coverage made handoff effortless.",
        date: "2026-11-10",
      },
    ],
    deliveryNote: "Completed & handed off with full runbook.",
  },
];

export const INITIAL_PROJECTS: Project[] = [
  {
    id: "proj-1",
    name: "Northstar Dispatch Portal",
    clientId: "cli-1",
    clientName: "Marcus Vance",
    platform: "Upwork",
    status: "Active",
    progress: 74,
    deadline: "2026-12-18",
    lastModified: "2026-12-06T11:20:00Z",
    budget: "$8,500",
    techStack: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Stripe"],
    description:
      "Multi-tenant freight dispatch and carrier invoicing platform with real-time webhook tracking and role-based permissions.",
    repoName: "romee-dev/northstar-dispatch",
    deploymentUrl: "https://staging.northstar-dispatch.vercel.app",
    tasks: [
      {
        id: "t-1",
        title: "Implement Stripe webhook idempotency guard",
        milestone: "Billing & Invoicing",
        status: "Done",
        priority: "High",
        dueDate: "2026-12-02",
      },
      {
        id: "t-2",
        title: "Build CSV carrier manifest exporter",
        milestone: "Reporting",
        status: "In Progress",
        priority: "High",
        dueDate: "2026-12-09",
      },
      {
        id: "t-3",
        title: "Add Playwright E2E tests for dispatcher role",
        milestone: "QA & Handoff",
        status: "Todo",
        priority: "Medium",
        dueDate: "2026-12-14",
      },
    ],
    requirements: [
      {
        id: "req-1",
        title: "Role-based tenant isolation",
        description: "Dispatchers, Carriers, and Admins must only access scoped organization records.",
        status: "Approved",
      },
      {
        id: "req-2",
        title: "Automated weekly manifest export",
        description: "Support RFC-4180 CSV export filtered by carrier ID and date window.",
        status: "Revised",
      },
    ],
    documentation:
      "## Architecture Notes\n\n- **Auth**: Session cookies with HMAC verification and organization claim.\n- **Database**: PostgreSQL with row-level tenant filtering in Prisma middleware.\n- **Webhooks**: Stripe events verified via `stripe.webhooks.constructEvent` and deduplicated in `webhook_events` table.",
    files: [
      { id: "f-1", name: "northstar-erd-v3.pdf", size: "1.4 MB", type: "PDF", updatedAt: "2026-12-01" },
      { id: "f-2", name: "carrier-csv-spec.md", size: "18 KB", type: "Markdown", updatedAt: "2026-12-04" },
    ],
    activity: [
      { id: "act-1", action: "Pushed commit 8a3f91c", detail: "feat: add carrier filter index on shipments", timestamp: "2026-12-06T11:20:00Z" },
      { id: "act-2", action: "Staging deployed", detail: "Vercel preview ready in 41s", timestamp: "2026-12-06T09:15:00Z" },
      { id: "act-3", action: "Client revision logged", detail: "Marcus requested CSV date range picker", timestamp: "2026-12-04T16:40:00Z" },
    ],
  },
  {
    id: "proj-2",
    name: "Kinetix Headless Storefront",
    clientId: "cli-2",
    clientName: "Elena Rostova",
    platform: "Direct",
    status: "In Review",
    progress: 88,
    deadline: "2026-12-14",
    lastModified: "2026-12-06T08:45:00Z",
    budget: "$6,400",
    techStack: ["Next.js", "Tailwind CSS", "Shopify Storefront API", "Cloudflare"],
    description:
      "High-performance headless e-commerce storefront with interactive product configurator and multi-currency edge caching.",
    repoName: "romee-dev/kinetix-storefront",
    deploymentUrl: "https://kinetix-preview.pages.dev",
    tasks: [
      {
        id: "t-4",
        title: "Adjust mobile cart drawer sticky footer padding",
        milestone: "UI Polish",
        status: "In Progress",
        priority: "Medium",
        dueDate: "2026-12-08",
      },
      {
        id: "t-5",
        title: "Verify EUR/USD currency cookie persistence",
        milestone: "QA & Handoff",
        status: "Done",
        priority: "High",
        dueDate: "2026-12-05",
      },
    ],
    requirements: [
      {
        id: "req-3",
        title: "Sub-second LCP on product pages",
        description: "ISR + edge-cached product variants with optimistic cart mutations.",
        status: "Approved",
      },
    ],
    documentation:
      "## Storefront Caching Strategy\n\nProduct queries use `revalidate: 300` with on-demand tag invalidation triggered by Shopify inventory webhooks.",
    files: [
      { id: "f-3", name: "kinetix-brand-tokens.json", size: "12 KB", type: "JSON", updatedAt: "2026-11-29" },
    ],
    activity: [
      { id: "act-4", action: "Lighthouse audit passed", detail: "Performance 98 / Accessibility 100", timestamp: "2026-12-06T08:45:00Z" },
    ],
  },
  {
    id: "proj-3",
    name: "FinPulse Metrics API",
    clientId: "cli-3",
    clientName: "David Chen",
    platform: "Fiverr",
    status: "Active",
    progress: 52,
    deadline: "2026-12-22",
    lastModified: "2026-12-05T19:10:00Z",
    budget: "$3,200",
    techStack: ["Node.js", "TypeScript", "Drizzle ORM", "PostgreSQL", "Railway"],
    description:
      "Subscription analytics engine calculating MRR, churn cohorts, and net revenue retention with scheduled Slack summaries.",
    repoName: "romee-dev/finpulse-api",
    deploymentUrl: "https://api-staging.finpulse.up.railway.app",
    tasks: [
      {
        id: "t-6",
        title: "Write cohort retention SQL materialized view",
        milestone: "Core Analytics",
        status: "In Progress",
        priority: "High",
        dueDate: "2026-12-11",
      },
      {
        id: "t-7",
        title: "Configure Slack digest cron job",
        milestone: "Notifications",
        status: "Todo",
        priority: "Low",
        dueDate: "2026-12-17",
      },
    ],
    requirements: [
      {
        id: "req-4",
        title: "Accurate MRR proration handling",
        description: "Handle mid-cycle upgrades and downgrades without double-counting.",
        status: "Approved",
      },
    ],
    documentation: "## Cohort Query Design\n\nMaterialized views refresh hourly via pg_cron.",
    files: [],
    activity: [
      { id: "act-5", action: "Migration 004_cohorts applied", detail: "Added composite index on subscriptions(org_id, period_start)", timestamp: "2026-12-05T19:10:00Z" },
    ],
  },
  {
    id: "proj-4",
    name: "Nordic Patient Intake",
    clientId: "cli-4",
    clientName: "Hannah Lindqvist",
    platform: "Upwork",
    status: "Completed",
    progress: 100,
    deadline: "2026-11-15",
    lastModified: "2026-11-14T15:00:00Z",
    budget: "$11,400",
    techStack: ["Next.js", "TypeScript", "Supabase", "Playwright"],
    description:
      "Encrypted patient onboarding and intake form platform with GDPR audit trail and automated PDF summaries.",
    repoName: "romee-dev/nordic-intake",
    deploymentUrl: "https://intake.nordichealth.se",
    tasks: [
      {
        id: "t-8",
        title: "Final security headers & CSP verification",
        milestone: "Delivery",
        status: "Done",
        priority: "High",
        dueDate: "2026-11-12",
      },
    ],
    requirements: [
      {
        id: "req-5",
        title: "EU-only data residency",
        description: "All storage buckets and Postgres instances pinned to eu-north-1.",
        status: "Approved",
      },
    ],
    documentation: "## Handoff Summary\n\nTransferred ownership of GitHub repo and Supabase org to Hannah.",
    files: [
      { id: "f-4", name: "gdpr-compliance-checklist.pdf", size: "620 KB", type: "PDF", updatedAt: "2026-11-14" },
    ],
    activity: [
      { id: "act-6", action: "Project delivered", detail: "Client approved final milestone", timestamp: "2026-11-14T15:00:00Z" },
    ],
  },
  {
    id: "proj-5",
    name: "Veloce Booking Engine",
    clientId: "cli-2",
    clientName: "Elena Rostova",
    platform: "Direct",
    status: "Planning",
    progress: 15,
    deadline: "2027-01-10",
    lastModified: "2026-12-03T10:00:00Z",
    budget: "$4,800",
    techStack: ["Next.js", "TypeScript", "tRPC", "PostgreSQL"],
    description:
      "Appointment scheduling and studio resource booking system with Google Calendar two-way sync.",
    tasks: [
      {
        id: "t-9",
        title: "Draft OAuth2 calendar sync architecture",
        milestone: "Architecture",
        status: "Todo",
        priority: "Medium",
        dueDate: "2026-12-15",
      },
    ],
    requirements: [
      {
        id: "req-6",
        title: "Conflict-free slot locking",
        description: "Use serializable transactions when reserving studio slots.",
        status: "Pending",
      },
    ],
    documentation: "## Initial Discovery\n\nScoping OAuth2 token refresh workers.",
    files: [],
    activity: [
      { id: "act-7", action: "Project created", detail: "Initial scope imported from discovery call", timestamp: "2026-12-03T10:00:00Z" },
    ],
  },
];

export const INITIAL_WORKFLOWS: Workflow[] = [
  {
    id: "wf-1",
    name: "Full-Stack Client Delivery Pipeline",
    description:
      "End-to-end freelance engineering workflow from client requirement intake to production deployment and handoff.",
    category: "Full-Stack",
    status: "Active",
    lastExecuted: "2026-12-06T09:30:00Z",
    executionCount: 18,
    nodes: [
      {
        id: "n-1",
        type: "workflowNode",
        position: { x: 40, y: 120 },
        data: {
          title: "1. Client Requirements",
          description: "Capture scope, deliverables, acceptance criteria, and timeline.",
          stepType: "trigger",
          status: "completed",
          estimatedTime: "45m",
          checklist: [
            { id: "c1", label: "Collect functional requirements", done: true },
            { id: "c2", label: "Confirm milestones & budget", done: true },
          ],
        },
      },
      {
        id: "n-2",
        type: "workflowNode",
        position: { x: 320, y: 120 },
        data: {
          title: "2. Requirement Analysis",
          description: "Break down user stories, edge cases, and data model.",
          stepType: "process",
          status: "completed",
          estimatedTime: "1.5h",
          checklist: [
            { id: "c3", label: "Draft ERD & API contracts", done: true },
            { id: "c4", label: "Identify third-party dependencies", done: true },
          ],
        },
      },
      {
        id: "n-3",
        type: "workflowNode",
        position: { x: 600, y: 120 },
        data: {
          title: "3. Project Initialization",
          description: "Scaffold repo, TypeScript config, lint rules, and CI.",
          stepType: "process",
          status: "completed",
          estimatedTime: "30m",
          checklist: [
            { id: "c5", label: "Initialize Next.js + Tailwind", done: true },
            { id: "c6", label: "Connect GitHub & Vercel preview", done: true },
          ],
        },
      },
      {
        id: "n-4",
        type: "workflowNode",
        position: { x: 880, y: 30 },
        data: {
          title: "4. Frontend Development",
          description: "Build accessible UI views, state management, and responsive layouts.",
          stepType: "process",
          status: "running",
          estimatedTime: "6h",
          checklist: [
            { id: "c7", label: "Implement design tokens & shell", done: true },
            { id: "c8", label: "Wire interactive forms & tables", done: false },
          ],
        },
      },
      {
        id: "n-5",
        type: "workflowNode",
        position: { x: 880, y: 220 },
        data: {
          title: "5. Backend Development",
          description: "Implement API routes, auth guards, and webhook handlers.",
          stepType: "process",
          status: "idle",
          estimatedTime: "5h",
          checklist: [
            { id: "c9", label: "Add Zod request validation", done: false },
            { id: "c10", label: "Implement rate limiting", done: false },
          ],
        },
      },
      {
        id: "n-6",
        type: "workflowNode",
        position: { x: 1170, y: 120 },
        data: {
          title: "6. Database Integration",
          description: "Run schema migrations, indexes, and seed scripts.",
          stepType: "process",
          status: "idle",
          estimatedTime: "2h",
          checklist: [
            { id: "c11", label: "Verify migration rollback safety", done: false },
          ],
        },
      },
      {
        id: "n-7",
        type: "workflowNode",
        position: { x: 1450, y: 120 },
        data: {
          title: "7. Testing and QA",
          description: "Run Playwright E2E suite and cross-browser checks.",
          stepType: "condition",
          status: "idle",
          estimatedTime: "2h",
          checklist: [
            { id: "c12", label: "All critical E2E tests pass", done: false },
            { id: "c13", label: "Verify zero console errors", done: false },
          ],
        },
      },
      {
        id: "n-8",
        type: "workflowNode",
        position: { x: 1730, y: 60 },
        data: {
          title: "8. Deployment",
          description: "Promote verified build to production and verify healthchecks.",
          stepType: "process",
          status: "idle",
          estimatedTime: "45m",
          checklist: [
            { id: "c14", label: "Verify production env variables", done: false },
          ],
        },
      },
      {
        id: "n-9",
        type: "workflowNode",
        position: { x: 2010, y: 120 },
        data: {
          title: "9. Client Delivery",
          description: "Send walkthrough, documentation, and repository transfer.",
          stepType: "delivery",
          status: "idle",
          estimatedTime: "30m",
          checklist: [
            { id: "c15", label: "Share Loom walkthrough & runbook", done: false },
          ],
        },
      },
    ],
    edges: [
      { id: "e1-2", source: "n-1", target: "n-2" },
      { id: "e2-3", source: "n-2", target: "n-3" },
      { id: "e3-4", source: "n-3", target: "n-4", label: "UI Track" },
      { id: "e3-5", source: "n-3", target: "n-5", label: "API Track" },
      { id: "e4-6", source: "n-4", target: "n-6" },
      { id: "e5-6", source: "n-5", target: "n-6" },
      { id: "e6-7", source: "n-6", target: "n-7" },
      { id: "e7-8", source: "n-7", target: "n-8", label: "QA Passed" },
      { id: "e8-9", source: "n-8", target: "n-9" },
    ],
  },
  {
    id: "wf-2",
    name: "SaaS MVP Rapid Launch",
    description: "Streamlined 5-step workflow for Fiverr/Upwork MVP builds with Auth and Stripe.",
    category: "Frontend",
    status: "Active",
    lastExecuted: "2026-12-04T14:15:00Z",
    executionCount: 11,
    isTemplate: true,
    nodes: [
      {
        id: "m-1",
        type: "workflowNode",
        position: { x: 60, y: 120 },
        data: {
          title: "1. Scope & Wireframes",
          description: "Lock core user flows and data entities.",
          stepType: "trigger",
          status: "completed",
          estimatedTime: "1h",
          checklist: [{ id: "mc1", label: "Approve 3 core screens", done: true }],
        },
      },
      {
        id: "m-2",
        type: "workflowNode",
        position: { x: 350, y: 120 },
        data: {
          title: "2. Auth & Billing Setup",
          description: "Configure NextAuth/Clerk and Stripe Checkout.",
          stepType: "process",
          status: "completed",
          estimatedTime: "2h",
          checklist: [{ id: "mc2", label: "Test webhook locally", done: true }],
        },
      },
      {
        id: "m-3",
        type: "workflowNode",
        position: { x: 640, y: 120 },
        data: {
          title: "3. Core Feature Build",
          description: "Implement primary CRUD and dashboard views.",
          stepType: "process",
          status: "idle",
          estimatedTime: "6h",
          checklist: [{ id: "mc3", label: "Responsive mobile audit", done: false }],
        },
      },
      {
        id: "m-4",
        type: "workflowNode",
        position: { x: 930, y: 120 },
        data: {
          title: "4. Staging & Client Review",
          description: "Deploy preview and collect revision notes.",
          stepType: "delivery",
          status: "idle",
          estimatedTime: "1h",
          checklist: [{ id: "mc4", label: "Send preview URL", done: false }],
        },
      },
    ],
    edges: [
      { id: "me1-2", source: "m-1", target: "m-2" },
      { id: "me2-3", source: "m-2", target: "m-3" },
      { id: "me3-4", source: "m-3", target: "m-4" },
    ],
  },
  {
    id: "wf-3",
    name: "Pre-Delivery QA & Security Gate",
    description: "Verification checklist before transferring repository ownership to a client.",
    category: "QA & Delivery",
    status: "Active",
    lastExecuted: "2026-12-01T17:00:00Z",
    executionCount: 24,
    isTemplate: true,
    nodes: [
      {
        id: "q-1",
        type: "workflowNode",
        position: { x: 60, y: 120 },
        data: {
          title: "1. Secret & Env Audit",
          description: "Ensure zero hardcoded keys and clean .env.example.",
          stepType: "trigger",
          status: "completed",
          estimatedTime: "20m",
          checklist: [{ id: "qc1", label: "Run git-secrets scan", done: true }],
        },
      },
      {
        id: "q-2",
        type: "workflowNode",
        position: { x: 360, y: 120 },
        data: {
          title: "2. Playwright Regression",
          description: "Execute critical path tests on staging.",
          stepType: "condition",
          status: "completed",
          estimatedTime: "30m",
          checklist: [{ id: "qc2", label: "Auth & checkout specs green", done: true }],
        },
      },
      {
        id: "q-3",
        type: "workflowNode",
        position: { x: 660, y: 120 },
        data: {
          title: "3. Handoff Package",
          description: "Deliver README, architecture diagram, and credentials.",
          stepType: "delivery",
          status: "completed",
          estimatedTime: "30m",
          checklist: [{ id: "qc3", label: "Transfer GitHub repo", done: true }],
        },
      },
    ],
    edges: [
      { id: "qe1-2", source: "q-1", target: "q-2" },
      { id: "qe2-3", source: "q-2", target: "q-3" },
    ],
  },
];

export const INITIAL_SNIPPETS: CodeSnippet[] = [
  {
    id: "snip-1",
    title: "Idempotent Stripe Webhook Handler",
    description:
      "Verifies Stripe signature and deduplicates event IDs in PostgreSQL before processing subscription updates.",
    language: "TypeScript",
    category: "API",
    tags: ["Stripe", "Webhooks", "Next.js", "PostgreSQL"],
    favorite: true,
    lastUsed: "2026-12-06T10:15:00Z",
    projectId: "proj-1",
    code: `import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  const payload = await req.text();
  const sig = req.headers.get("stripe-signature");

  if (!sig) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(
      payload,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const existing = await db.webhookEvent.findUnique({
    where: { id: event.id },
  });

  if (existing) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  await db.webhookEvent.create({
    data: { id: event.id, type: event.type },
  });

  return NextResponse.json({ received: true });
}`,
    versions: [
      {
        version: "v1.2",
        date: "2026-12-02",
        note: "Added webhook_events table deduplication check",
        code: `// v1.2 with DB idempotency guard`,
      },
      {
        version: "v1.0",
        date: "2026-11-18",
        note: "Initial Stripe signature verification",
        code: `// v1.0 basic constructEvent`,
      },
    ],
  },
  {
    id: "snip-2",
    title: "RFC-4180 CSV Export Stream",
    description:
      "Generates properly escaped CSV downloads in browser or edge routes with formula-injection protection.",
    language: "TypeScript",
    category: "UI",
    tags: ["CSV", "Export", "Security"],
    favorite: true,
    lastUsed: "2026-12-05T16:40:00Z",
    projectId: "proj-1",
    code: `export function toSafeCsv<T extends Record<string, unknown>>(
  rows: T[],
  columns: (keyof T)[]
): string {
  const escapeCell = (value: unknown): string => {
    const raw = value == null ? "" : String(value);
    const neutralized = /^[=+\\-@]/.test(raw) ? "'" + raw : raw;
    return \`"\${neutralized.replace(/"/g, '""')}"\`;
  };

  const header = columns.map((col) => escapeCell(String(col))).join(",");
  const body = rows.map((row) =>
    columns.map((col) => escapeCell(row[col])).join(",")
  );

  return [header, ...body].join("\\r\\n");
}`,
    versions: [
      {
        version: "v1.1",
        date: "2026-12-05",
        note: "Added CSV formula injection prefixing",
        code: `// v1.1 formula injection guard`,
      },
    ],
  },
  {
    id: "snip-3",
    title: "Drizzle Cohort Retention Query",
    description:
      "PostgreSQL CTE calculating monthly recurring revenue retention grouped by signup cohort.",
    language: "SQL",
    category: "Database",
    tags: ["PostgreSQL", "Analytics", "MRR"],
    favorite: false,
    lastUsed: "2026-12-05T18:50:00Z",
    projectId: "proj-3",
    code: `WITH cohorts AS (
  SELECT
    org_id,
    DATE_TRUNC('month', MIN(started_at)) AS cohort_month
  FROM subscriptions
  GROUP BY org_id
)
SELECT
  c.cohort_month,
  DATE_TRUNC('month', i.paid_at) AS billing_month,
  COUNT(DISTINCT i.org_id) AS active_orgs,
  SUM(i.amount_cents) / 100.0 AS mrr_usd
FROM cohorts c
JOIN invoices i ON i.org_id = c.org_id
WHERE i.status = 'paid'
GROUP BY 1, 2
ORDER BY 1 DESC, 2 ASC;`,
    versions: [
      {
        version: "v1.0",
        date: "2026-12-05",
        note: "Initial cohort aggregation CTE",
        code: `// v1.0`,
      },
    ],
  },
  {
    id: "snip-4",
    title: "Playwright Auth Storage State Helper",
    description:
      "Logs in once during global setup and reuses authenticated cookies across E2E specs.",
    language: "TypeScript",
    category: "Testing",
    tags: ["Playwright", "E2E", "Auth"],
    favorite: false,
    lastUsed: "2026-12-03T13:10:00Z",
    projectId: "proj-4",
    code: `import { test as setup, expect } from "@playwright/test";

const authFile = "playwright/.auth/user.json";

setup("authenticate dispatcher", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(process.env.TEST_USER_EMAIL!);
  await page.getByLabel("Password").fill(process.env.TEST_USER_PASSWORD!);
  await page.getByRole("button", { name: "Sign in" }).click();

  await expect(page).toHaveURL(/\\/dashboard/);
  await page.context().storageState({ path: authFile });
});`,
    versions: [
      {
        version: "v1.0",
        date: "2026-11-20",
        note: "Global auth setup",
        code: `// v1.0`,
      },
    ],
  },
  {
    id: "snip-5",
    title: "Zero-Downtime Postgres Backup Script",
    description:
      "Compresses a pg_dump snapshot with timestamp and verifies archive integrity.",
    language: "Bash",
    category: "DevOps",
    tags: ["PostgreSQL", "Backup", "CLI"],
    favorite: true,
    lastUsed: "2026-11-30T08:00:00Z",
    code: `#!/usr/bin/env bash
set -euo pipefail

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
OUT_FILE="backups/prod_\${TIMESTAMP}.sql.gz"

mkdir -p backups
pg_dump "$DATABASE_URL" --no-owner --no-acl | gzip -9 > "$OUT_FILE"
gzip -t "$OUT_FILE"
echo "Verified backup: $OUT_FILE"`,
    versions: [
      {
        version: "v1.0",
        date: "2026-11-30",
        note: "Added gzip -t integrity check",
        code: `// v1.0`,
      },
    ],
  },
];

export const INITIAL_NOTES: KnowledgeNote[] = [
  {
    id: "note-1",
    title: "Next.js 16 Dynamic Route Params & Caching",
    folder: "Architecture",
    tags: ["Next.js", "App Router", "TypeScript"],
    favorite: true,
    updatedAt: "2026-12-05T14:20:00Z",
    content: `# Next.js 16 Dynamic Route Params

In recent Next.js App Router versions, \`params\` and \`searchParams\` in Server Components are asynchronous Promises.

## Pattern
\`\`\`tsx
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProjectView id={id} />;
}
\`\`\`

## Key Reminders
- Always await \`params\` before accessing properties.
- For client components, \`useParams()\` remains synchronous.`,
  },
  {
    id: "note-2",
    title: "Fixing Prisma Connection Exhaustion in Serverless",
    folder: "Bug Solutions",
    tags: ["Prisma", "PostgreSQL", "Vercel"],
    favorite: true,
    updatedAt: "2026-12-03T10:15:00Z",
    content: `# Prisma Connection Pool Exhaustion

When deploying to Vercel serverless functions, each cold start can open new Postgres connections.

## Solution
1. Use PgBouncer / Transaction Pooler URL on port \`6543\` with \`?pgbouncer=true\`.
2. Keep \`DIRECT_URL\` on port \`5432\` solely for \`prisma migrate deploy\`.
3. Cache \`PrismaClient\` on \`globalThis\` in development to avoid HMR leaks.`,
  },
  {
    id: "note-3",
    title: "Essential Git & SSH Debug Commands",
    folder: "CLI & Commands",
    tags: ["Git", "SSH", "DevOps"],
    favorite: false,
    updatedAt: "2026-11-28T09:00:00Z",
    content: `# Quick Git & SSH Commands

- Reset local branch to match origin:
  \`git fetch origin && git reset --hard origin/main\`
- Squash last 3 commits interactively:
  \`git rebase -i HEAD~3\`
- Test SSH identity for client GitHub org:
  \`ssh -T git@github.com\``,
  },
  {
    id: "note-4",
    title: "Upwork & Fiverr Milestone Handoff Checklist",
    folder: "Client Playbooks",
    tags: ["Freelance", "Handoff", "QA"],
    favorite: false,
    updatedAt: "2026-11-24T17:30:00Z",
    content: `# Client Handoff Standard Operating Procedure

1. Rotate any temporary staging secrets used during development.
2. Verify \`.env.example\` documents every required environment variable.
3. Record a 3-minute walkthrough covering admin flows and deployment steps.
4. Transfer repository ownership and confirm client has admin access on Vercel/Cloudflare.`,
  },
];

export const INITIAL_TEST_CASES: TestCase[] = [
  {
    id: "tc-1",
    title: "Dispatcher cannot view another tenant's shipments",
    projectId: "proj-1",
    projectName: "Northstar Dispatch Portal",
    suite: "Regression",
    status: "Passed",
    lastRun: "2026-12-06T09:10:00Z",
    duration: "1.8s",
    assignee: "Romee",
  },
  {
    id: "tc-2",
    title: "Stripe invoice webhook rejects tampered signature",
    projectId: "proj-1",
    projectName: "Northstar Dispatch Portal",
    suite: "API",
    status: "Passed",
    lastRun: "2026-12-06T09:10:00Z",
    duration: "0.4s",
    assignee: "Romee",
  },
  {
    id: "tc-3",
    title: "Mobile cart drawer checkout button stays above fold",
    projectId: "proj-2",
    projectName: "Kinetix Headless Storefront",
    suite: "E2E",
    status: "Failed",
    lastRun: "2026-12-05T18:20:00Z",
    duration: "3.2s",
    assignee: "Romee",
  },
  {
    id: "tc-4",
    title: "EUR/USD currency switch updates cart subtotal",
    projectId: "proj-2",
    projectName: "Kinetix Headless Storefront",
    suite: "Smoke",
    status: "Passed",
    lastRun: "2026-12-05T18:20:00Z",
    duration: "2.1s",
    assignee: "Romee",
  },
  {
    id: "tc-5",
    title: "MRR proration handles mid-month plan upgrade",
    projectId: "proj-3",
    projectName: "FinPulse Metrics API",
    suite: "API",
    status: "Pending",
    lastRun: "2026-12-04T15:00:00Z",
    duration: "—",
    assignee: "Romee",
  },
];

export const INITIAL_BUGS: BugReport[] = [
  {
    id: "bug-1",
    title: "Cart drawer bottom CTA clipped by iOS Safari toolbar",
    projectId: "proj-2",
    projectName: "Kinetix Headless Storefront",
    severity: "High",
    status: "In Progress",
    reportedAt: "2026-12-05",
    reproSteps: "Open cart on iPhone 15 Safari -> scroll items -> checkout CTA overlaps safe-area-inset-bottom.",
  },
  {
    id: "bug-2",
    title: "CSV export omits timezone offset on UTC midnight boundaries",
    projectId: "proj-1",
    projectName: "Northstar Dispatch Portal",
    severity: "Medium",
    status: "Open",
    reportedAt: "2026-12-04",
    reproSteps: "Filter shipments 2026-12-01 to 2026-12-01 in EST -> shipments created at 22:00 EST appear on next day.",
  },
  {
    id: "bug-3",
    title: "Duplicate webhook retry increments invoice counter",
    projectId: "proj-1",
    projectName: "Northstar Dispatch Portal",
    severity: "Critical",
    status: "Resolved",
    reportedAt: "2026-11-29",
    reproSteps: "Replay invoice.paid event via Stripe CLI -> counter incremented twice.",
  },
];

export const INITIAL_PLAYWRIGHT_SCRIPTS: PlaywrightScript[] = [
  {
    id: "pw-1",
    name: "northstar-tenant-isolation.spec.ts",
    targetUrl: "https://staging.northstar-dispatch.vercel.app",
    lastStatus: "Passed",
    lastRun: "2026-12-06T09:10:00Z",
    code: `import { test, expect } from "@playwright/test";

test("enforces tenant isolation on shipment detail", async ({ page }) => {
  await page.goto("/shipments/shp_other_tenant_99");
  await expect(page.getByText("Shipment not found")).toBeVisible();
  await expect(page).toHaveURL(/\\/404|\\/shipments/);
});`,
  },
  {
    id: "pw-2",
    name: "kinetix-checkout-mobile.spec.ts",
    targetUrl: "https://kinetix-preview.pages.dev",
    lastStatus: "Failed",
    lastRun: "2026-12-05T18:20:00Z",
    code: `import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("sticky checkout button is visible in viewport", async ({ page }) => {
  await page.goto("/products/kinetix-desk-lamp");
  await page.getByRole("button", { name: "Add to cart" }).click();
  const checkoutBtn = page.getByRole("button", { name: "Proceed to checkout" });
  await expect(checkoutBtn).toBeInViewport();
});`,
  },
];

export const INITIAL_REPOS: GitHubRepo[] = [
  {
    id: "repo-1",
    name: "northstar-dispatch",
    owner: "romee-dev",
    branch: "main",
    visibility: "Private",
    status: "Synced",
    projectId: "proj-1",
    projectName: "Northstar Dispatch Portal",
    lastCommit: {
      hash: "8a3f91c",
      message: "feat: add carrier filter index on shipments",
      author: "romee-dev",
      timestamp: "2026-12-06T11:20:00Z",
    },
    openPRs: 2,
  },
  {
    id: "repo-2",
    name: "kinetix-storefront",
    owner: "romee-dev",
    branch: "release/v1.2",
    visibility: "Private",
    status: "Synced",
    projectId: "proj-2",
    projectName: "Kinetix Headless Storefront",
    lastCommit: {
      hash: "4d2e01a",
      message: "perf: preload hero product variant images",
      author: "romee-dev",
      timestamp: "2026-12-06T08:30:00Z",
    },
    openPRs: 1,
  },
  {
    id: "repo-3",
    name: "finpulse-api",
    owner: "romee-dev",
    branch: "feat/cohort-views",
    visibility: "Private",
    status: "Behind",
    projectId: "proj-3",
    projectName: "FinPulse Metrics API",
    lastCommit: {
      hash: "c91b44e",
      message: "chore: add drizzle migration 004_cohorts",
      author: "romee-dev",
      timestamp: "2026-12-05T19:05:00Z",
    },
    openPRs: 0,
  },
  {
    id: "repo-4",
    name: "nordic-intake",
    owner: "nordic-healthtech",
    branch: "main",
    visibility: "Private",
    status: "Synced",
    projectId: "proj-4",
    projectName: "Nordic Patient Intake",
    lastCommit: {
      hash: "f08c11d",
      message: "docs: add production runbook and env template",
      author: "romee-dev",
      timestamp: "2026-11-14T14:50:00Z",
    },
    openPRs: 0,
  },
];

export const INITIAL_DEPLOYMENTS: DeploymentRecord[] = [
  {
    id: "dep-1",
    projectId: "proj-1",
    projectName: "Northstar Dispatch Portal",
    provider: "Vercel",
    environment: "Preview",
    status: "Ready",
    url: "https://staging.northstar-dispatch.vercel.app",
    branch: "main",
    commitHash: "8a3f91c",
    duration: "41s",
    timestamp: "2026-12-06T09:15:00Z",
    logs: [
      "[09:14:19] Cloning github.com/romee-dev/northstar-dispatch (8a3f91c)",
      "[09:14:26] Installing dependencies with npm ci (cache hit)",
      "[09:14:42] Running next build — 18 routes compiled",
      "[09:14:58] Edge middleware & static assets uploaded",
      "[09:15:00] Deployment ready: https://staging.northstar-dispatch.vercel.app",
    ],
  },
  {
    id: "dep-2",
    projectId: "proj-2",
    projectName: "Kinetix Headless Storefront",
    provider: "Cloudflare",
    environment: "Preview",
    status: "Ready",
    url: "https://kinetix-preview.pages.dev",
    branch: "release/v1.2",
    commitHash: "4d2e01a",
    duration: "29s",
    timestamp: "2026-12-06T08:35:00Z",
    logs: [
      "[08:34:31] Building Next.js on Cloudflare Pages",
      "[08:34:54] Optimizing 24 static product routes",
      "[08:35:00] Published to global edge network",
    ],
  },
  {
    id: "dep-3",
    projectId: "proj-3",
    projectName: "FinPulse Metrics API",
    provider: "Railway",
    environment: "Staging",
    status: "Failed",
    url: "https://api-staging.finpulse.up.railway.app",
    branch: "feat/cohort-views",
    commitHash: "c91b44e",
    duration: "54s",
    timestamp: "2026-12-05T19:18:00Z",
    logs: [
      "[19:17:06] Building container image from Dockerfile",
      "[19:17:44] Running drizzle-kit migrate",
      "[19:17:58] ERROR: role 'analytics_ro' does not exist in staging DB",
      "[19:18:00] Deployment exited with code 1",
    ],
  },
  {
    id: "dep-4",
    projectId: "proj-4",
    projectName: "Nordic Patient Intake",
    provider: "Vercel",
    environment: "Production",
    status: "Ready",
    url: "https://intake.nordichealth.se",
    branch: "main",
    commitHash: "f08c11d",
    duration: "38s",
    timestamp: "2026-11-14T15:02:00Z",
    logs: [
      "[15:01:24] Production build verified",
      "[15:02:02] Live at https://intake.nordichealth.se",
    ],
  },
];

export const INITIAL_AUTOMATIONS: AutomationRule[] = [
  {
    id: "auto-1",
    name: "Staging Deploy Client Notification",
    description: "Send a formatted preview link and changelog summary when main deploys to Staging.",
    trigger: "Deployment Ready (Preview/Staging)",
    action: "Post summary to Client Portal & Slack",
    enabled: true,
    lastRun: "2026-12-06T09:15:00Z",
    runCount: 34,
    lastStatus: "Success",
  },
  {
    id: "auto-2",
    name: "PR Playwright Smoke Gate",
    description: "Run smoke test suite automatically whenever a pull request targets main.",
    trigger: "GitHub Pull Request Opened",
    action: "Execute Smoke Playwright Suite",
    enabled: true,
    lastRun: "2026-12-05T18:20:00Z",
    runCount: 21,
    lastStatus: "Success",
  },
  {
    id: "auto-3",
    name: "Deadline 48h Reminder",
    description: "Create a high-priority task alert 48 hours before a project milestone deadline.",
    trigger: "Daily Schedule (09:00 UTC)",
    action: "Notify Workspace & Pin Task",
    enabled: true,
    lastRun: "2026-12-06T09:00:00Z",
    runCount: 12,
    lastStatus: "Success",
  },
  {
    id: "auto-4",
    name: "Weekly Invoice Time Rollup",
    description: "Aggregate billable hours across active Upwork and Direct projects every Friday.",
    trigger: "Weekly Cron (Fri 17:00)",
    action: "Generate CSV Timesheet Draft",
    enabled: false,
    lastRun: "2026-11-29T17:00:00Z",
    runCount: 8,
    lastStatus: "Skipped",
  },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "Staging deployment failed on FinPulse",
    detail: "Missing role 'analytics_ro' during Drizzle migration.",
    time: "14h ago",
    read: false,
    type: "warning",
  },
  {
    id: "notif-2",
    title: "New revision from Marcus Vance",
    detail: "Northstar Dispatch Portal: CSV date range picker requested.",
    time: "2d ago",
    read: false,
    type: "info",
  },
  {
    id: "notif-3",
    title: "Northstar preview deployed",
    detail: "Commit 8a3f91c is live on Vercel staging.",
    time: "9h ago",
    read: true,
    type: "success",
  },
];
