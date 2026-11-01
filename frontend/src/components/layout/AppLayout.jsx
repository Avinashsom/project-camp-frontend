import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { FolderKanban, LogOut, MailWarning, Menu, UserRound, X } from "lucide-react";
import Logo from "@/components/layout/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/authStore";
import { useHealth, useLogout, useResendVerification } from "@/hooks/useAuth";
import { useProjects } from "@/hooks/useProjects";
import { displayName } from "@/utils/format";
import { cn } from "@/utils/cn";

const navLinkClass = ({ isActive }) =>
  cn(
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-white/10 text-white" : "text-spruce-100 hover:bg-white/5 hover:text-white",
  );

function ApiStatus() {
  const { isSuccess, isError, isLoading } = useHealth();
  const label = isSuccess ? "API online" : isError ? "API unreachable" : "Checking API";
  return (
    <p className="flex items-center gap-2 px-3 text-xs text-spruce-200" role="status">
      <span
        className={cn("h-2 w-2 rounded-full", isSuccess && "bg-spruce-300", isError && "bg-red-400", isLoading && "bg-lantern-400")}
        aria-hidden="true"
      />
      {label}
    </p>
  );
}

function SidebarContent() {
  const user = useAuthStore((s) => s.user);
  const logout = useLogout();
  const { data: projects = [] } = useProjects();

  return (
    <div className="flex h-full flex-col">
      <div className="px-5 py-5">
        <Link to="/projects" aria-label="Project Camp home">
          <Logo className="text-white" />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3" aria-label="Main">
        <NavLink to="/projects" end className={navLinkClass}>
          <FolderKanban className="h-4 w-4" aria-hidden="true" />
          All projects
        </NavLink>

        {projects.length > 0 && (
          <div className="pt-4">
            <p className="px-3 pb-1 text-xs font-semibold text-spruce-300">Your projects</p>
            {projects.slice(0, 8).map((project) => (
              <NavLink key={project._id} to={`/projects/${project._id}`} className={navLinkClass}>
                <span
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-spruce-700 text-[10px] font-bold text-lantern-300"
                  aria-hidden="true"
                >
                  {project.name.charAt(0).toUpperCase()}
                </span>
                <span className="truncate">{project.name}</span>
              </NavLink>
            ))}
          </div>
        )}

        <div className="pt-4">
          <NavLink to="/profile" className={navLinkClass}>
            <UserRound className="h-4 w-4" aria-hidden="true" />
            Profile
          </NavLink>
        </div>
      </nav>

      <div className="space-y-3 border-t border-white/10 p-3">
        <ApiStatus />
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <Avatar user={user} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-white">{displayName(user)}</p>
            <p className="truncate text-xs text-spruce-200">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => logout.mutate()}
            aria-label="Log out"
            title="Log out"
            className="rounded-lg p-2 text-spruce-200 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function VerifyBanner() {
  const user = useAuthStore((s) => s.user);
  const resend = useResendVerification();
  if (!user || user.isEmailVerified) return null;
  return (
    <div className="flex flex-col gap-2 border-b border-lantern-300 bg-lantern-100 px-4 py-2.5 text-sm text-lantern-800 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p className="flex items-center gap-2">
        <MailWarning className="h-4 w-4 shrink-0" aria-hidden="true" />
        Your email address is not verified yet.
      </p>
      <Button size="sm" variant="secondary" loading={resend.isPending} onClick={() => resend.mutate()}>
        Send verification email
      </Button>
    </div>
  );
}

export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-spruce-900 lg:block">
        <SidebarContent />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-ink-950/50" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <aside className="relative h-full w-72 max-w-[85%] animate-fade-in bg-spruce-900">
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 rounded-lg p-2 text-spruce-100 hover:bg-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-ink-200 bg-white px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open menu"
          className="rounded-lg p-2 text-ink-700 hover:bg-ink-100"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Logo className="text-ink-900" dark />
      </header>

      <VerifyBanner />

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-8">
        <Outlet />
      </main>
    </div>
  );
}
