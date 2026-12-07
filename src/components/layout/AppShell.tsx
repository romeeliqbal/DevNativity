"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  GitBranch,
  Code2,
  BookOpen,
  TerminalSquare,
  ShieldCheck,
  GitCommitHorizontal,
  Rocket,
  Zap,
  Users,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Plus,
  Bell,
  HelpCircle,
  Sun,
  Moon,
  Menu,
  X,
  ChevronRight,
  Check,
  LogOut,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";
import { CommandPalette } from "./CommandPalette";
import { useWorkspace } from "@/context/WorkspaceContext";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Workspace",
    items: [
      { label: "Overview", href: "/", icon: LayoutDashboard },
      { label: "My Projects", href: "/projects", icon: FolderKanban },
      { label: "Clients", href: "/clients", icon: Users },
    ],
  },
  {
    title: "Engineering",
    items: [
      { label: "Workflow Builder", href: "/workflows", icon: GitBranch },
      { label: "Code Library", href: "/code-library", icon: Code2 },
      { label: "Knowledge Base", href: "/knowledge-base", icon: BookOpen },
      { label: "AI Assistant", href: "/assistant", icon: TerminalSquare },
    ],
  },
  {
    title: "Delivery & Ops",
    items: [
      { label: "QA & Testing", href: "/qa", icon: ShieldCheck },
      { label: "GitHub Integration", href: "/github", icon: GitCommitHorizontal },
      { label: "Deployments", href: "/deployments", icon: Rocket },
      { label: "Automations", href: "/automations", icon: Zap },
    ],
  },
  {
    title: "Insights",
    items: [
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

const ROUTE_LABELS: Record<string, string> = {
  "/": "Overview",
  "/projects": "My Projects",
  "/workflows": "Workflow Builder",
  "/code-library": "Code Library",
  "/knowledge-base": "Knowledge Base",
  "/assistant": "AI Assistant",
  "/qa": "QA & Testing",
  "/github": "GitHub Integration",
  "/deployments": "Deployments",
  "/automations": "Automations",
  "/clients": "Clients",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const { notifications, markAllNotificationsRead, projects } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setMobileOpen(false);
    setQuickCreateOpen(false);
    setNotifOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setQuickCreateOpen(false);
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const breadcrumbs = useMemo(() => {
    if (pathname === "/") return [{ label: "Overview", href: "/" }];
    const segments = pathname.split("/").filter(Boolean);
    if (segments[0] === "projects" && segments[1]) {
      const proj = projects.find((p) => p.id === segments[1]);
      return [
        { label: "My Projects", href: "/projects" },
        { label: proj ? proj.name : "Project Detail", href: pathname },
      ];
    }
    const base = `/${segments[0]}`;
    return [{ label: ROUTE_LABELS[base] || segments[0], href: base }];
  }, [pathname, projects]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => (
    <div className="flex h-full flex-col bg-[var(--bg-surface)] border-r border-[var(--border-neutral)]">
      {/* Brand Header */}
      <div
        className={cn(
          "flex h-14 items-center border-b border-[var(--border-neutral)] px-3.5 shrink-0",
          collapsed && !isMobile ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-2.5 min-w-0 focus-visible:outline-none"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#32174D] text-white">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M7 8l-4 4 4 4" />
              <path d="M17 8l4 4-4 4" />
              <path d="M14 4l-4 16" />
            </svg>
          </div>
          {(!collapsed || isMobile) && (
            <div className="flex items-baseline gap-1.5 truncate">
              <span className="text-[15px] font-semibold tracking-tight text-[var(--text-primary)]">
                DevFlow
              </span>
              <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                Pro
              </span>
            </div>
          )}
        </Link>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )
        )}
      </div>

      {/* Nav Groups */}
      <nav aria-label="Main Navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title}>
            {(!collapsed || isMobile) && (
              <p className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      title={collapsed && !isMobile ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md text-[13px] font-medium transition-colors",
                        collapsed && !isMobile
                          ? "h-9 w-9 mx-auto justify-center"
                          : "px-2.5 py-2",
                        active
                          ? "bg-[#32174D] text-white"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-tinted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="border-t border-[var(--border-neutral)] p-2.5 flex justify-center">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="rounded-md p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg-main)] text-[var(--text-primary)]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 sticky top-0 h-screen transition-[width] duration-200",
          collapsed ? "w-16" : "w-60"
        )}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-black/45"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false);
          }}
        >
          <aside className="w-64 h-full">
            <SidebarContent isMobile />
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navigation Bar */}
        {(quickCreateOpen || notifOpen || profileOpen) && (
          <div
            className="fixed inset-0 z-20"
            aria-hidden="true"
            onClick={() => {
              setQuickCreateOpen(false);
              setNotifOpen(false);
              setProfileOpen(false);
            }}
          />
        )}
        <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-neutral)] bg-[var(--bg-surface)] px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Breadcrumbs */}
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] min-w-0">
              <span className="hidden sm:inline text-[var(--text-muted)]">DevFlow</span>
              <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
              {breadcrumbs.map((bc, idx) => (
                <React.Fragment key={bc.href}>
                  {idx > 0 && (
                    <ChevronRight className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                  )}
                  <Link
                    href={bc.href}
                    className={cn(
                      "truncate",
                      idx === breadcrumbs.length - 1
                        ? "font-medium text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {bc.label}
                  </Link>
                </React.Fragment>
              ))}
            </nav>
          </div>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Global Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-2 h-8 rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] px-2.5 text-xs text-[var(--text-muted)] hover:border-[var(--border-purple)] hover:text-[var(--text-secondary)] transition-colors cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search workspace...</span>
              <kbd className="hidden md:inline-flex items-center rounded border border-[var(--border-neutral)] bg-[var(--bg-surface)] px-1 text-[10px] font-mono">
                ⌘K
              </kbd>
            </button>

            {/* Quick Create */}
            <div className="relative">
              <Button
                size="sm"
                variant="primary"
                icon={<Plus className="h-3.5 w-3.5" />}
                onClick={() => {
                  setQuickCreateOpen((v) => !v);
                  setNotifOpen(false);
                  setProfileOpen(false);
                }}
              >
                <span className="hidden sm:inline">New</span>
              </Button>
              {quickCreateOpen && (
                <div className="absolute right-0 mt-1.5 w-48 rounded-md border border-[var(--border-neutral)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] py-1 z-40">
                  {[
                    { label: "New Project", href: "/projects?new=1" },
                    { label: "New Workflow", href: "/workflows?new=1" },
                    { label: "New Code Snippet", href: "/code-library?new=1" },
                    { label: "New Knowledge Note", href: "/knowledge-base?new=1" },
                    { label: "New Client", href: "/clients?new=1" },
                  ].map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setQuickCreateOpen(false);
                        router.push(item.href);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[13px] text-[var(--text-primary)] hover:bg-[var(--bg-tinted)] cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setQuickCreateOpen(false);
                  setProfileOpen(false);
                }}
                className="relative inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--status-error)]" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-1.5 w-80 max-w-[calc(100vw-2rem)] rounded-md border border-[var(--border-neutral)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] z-40">
                  <div className="flex items-center justify-between border-b border-[var(--border-neutral)] px-3.5 py-2.5">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="inline-flex items-center gap-1 text-[11px] text-[var(--brand-accent-text)] hover:underline cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border-neutral)]">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className={cn(
                          "px-3.5 py-2.5",
                          !n.read && "bg-[var(--bg-tinted)]"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-medium text-[var(--text-primary)]">
                            {n.title}
                          </p>
                          <span className="text-[11px] text-[var(--text-muted)] shrink-0">
                            {n.time}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                          {n.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Help */}
            <button
              type="button"
              aria-label="Help and shortcuts"
              onClick={() => setHelpOpen(true)}
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Light/Dark Toggle */}
            <button
              type="button"
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              onClick={toggleTheme}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>

            {/* User Profile Menu */}
            <div className="relative">
              <button
                type="button"
                aria-label="User menu"
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                  setQuickCreateOpen(false);
                }}
                className="inline-flex h-8 items-center gap-2 rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] px-1.5 hover:border-[var(--border-purple)] cursor-pointer"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded bg-[#32174D] text-[10px] font-semibold text-white">
                  RM
                </span>
                <span className="hidden md:inline pr-1 text-xs font-medium text-[var(--text-primary)]">
                  Romee
                </span>
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-1.5 w-52 rounded-md border border-[var(--border-neutral)] bg-[var(--bg-surface)] shadow-[var(--shadow-md)] py-1 z-40">
                  <div className="border-b border-[var(--border-neutral)] px-3 py-2">
                    <p className="text-xs font-semibold text-[var(--text-primary)]">
                      Romee Mercer
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Full-Stack Freelance Engineer
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      router.push("/settings");
                    }}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-[13px] text-[var(--text-primary)] hover:bg-[var(--bg-tinted)] cursor-pointer"
                  >
                    <User className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    Workspace Settings
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-1.5 text-left text-[13px] text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />

      <Modal
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="DevFlow Keyboard Shortcuts & Documentation"
        description="Quick reference for navigating your freelance engineering workspace."
      >
        <div className="space-y-4 text-[13px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              { keys: "Ctrl / ⌘ + K", desc: "Open global search" },
              { keys: "Esc", desc: "Close active modal or drawer" },
            ].map((s) => (
              <div
                key={s.keys}
                className="flex items-center justify-between rounded-md border border-[var(--border-neutral)] bg-[var(--bg-main)] px-3 py-2"
              >
                <span className="text-[var(--text-secondary)]">{s.desc}</span>
                <kbd className="rounded border border-[var(--border-neutral)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px]">
                  {s.keys}
                </kbd>
              </div>
            ))}
          </div>
          <div className="rounded-md border border-[var(--border-neutral)] bg-[var(--bg-tinted)] p-3.5">
            <p className="font-medium text-[var(--text-primary)]">
              Local Persistence Active
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Changes you make to projects, workflows, code snippets, notes, and automations are persisted in your browser storage. You can reset sample data anytime in Settings.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
}
