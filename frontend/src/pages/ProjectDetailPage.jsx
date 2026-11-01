import { Link, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ListChecks, Settings, StickyNote, Users } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { ErrorState, Skeleton } from "@/components/ui/Feedback";
import TaskProgress from "@/components/projects/TaskProgress";
import ProjectSettings from "@/components/projects/ProjectSettings";
import TasksTab from "@/components/tasks/TasksTab";
import MembersTab from "@/components/members/MembersTab";
import NotesTab from "@/components/notes/NotesTab";
import { useProject } from "@/hooks/useProjects";
import { useTasks } from "@/hooks/useTasks";
import { usePermissions } from "@/hooks/usePermissions";
import { cn } from "@/utils/cn";

const TABS = [
  { id: "tasks", label: "Tasks", icon: ListChecks },
  { id: "members", label: "Members", icon: Users },
  { id: "notes", label: "Notes", icon: StickyNote },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function ProjectDetailPage() {
  const { projectId } = useParams();
  const [params, setParams] = useSearchParams();
  const { data: project, isLoading, isError, error, refetch } = useProject(projectId);
  const { data: allTasks } = useTasks(projectId);
  const perms = usePermissions(project?.role);

  const backLink = (
    <Link to="/projects" className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-spruce-700 hover:underline">
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      All projects
    </Link>
  );

  if (isLoading) {
    return (
      <>
        {backLink}
        <Skeleton className="h-9 w-64" />
        <Skeleton className="mt-3 h-5 w-96 max-w-full" />
        <Skeleton className="mt-8 h-64" />
      </>
    );
  }

  if (isError) {
    return (
      <>
        {backLink}
        <ErrorState error={error} title="We could not open this project" onRetry={refetch} />
      </>
    );
  }

  // Only admins see the settings tab
  const tabs = TABS.filter((tab) => tab.id !== "settings" || perms.canEditProject);
  const requested = params.get("tab");
  const active = tabs.some((t) => t.id === requested) ? requested : "tasks";

  return (
    <>
      {backLink}
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold sm:text-3xl">{project.name}</h1>
          <RoleBadge role={project.role} />
        </div>
        {project.description && <p className="mt-2 max-w-3xl text-ink-600">{project.description}</p>}
        <div className="mt-5 max-w-xl">
          <TaskProgress tasks={allTasks || []} />
        </div>
      </div>

      <div className="mb-6 overflow-x-auto border-b border-ink-200">
        <div role="tablist" aria-label="Project sections" className="flex min-w-max gap-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={active === id}
              aria-controls={`panel-${id}`}
              onClick={() => setParams({ tab: id }, { replace: true })}
              className={cn(
                "-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors",
                active === id
                  ? "border-spruce-700 text-spruce-800"
                  : "border-transparent text-ink-500 hover:border-ink-300 hover:text-ink-800",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" id={`panel-${active}`} aria-labelledby={`tab-${active}`}>
        {active === "tasks" && <TasksTab projectId={project._id} canManage={perms.canManageTasks} />}
        {active === "members" && <MembersTab project={project} canManage={perms.canManageMembers} />}
        {active === "notes" && <NotesTab projectId={project._id} canManage={perms.canManageNotes} />}
        {active === "settings" && <ProjectSettings project={project} />}
      </div>
    </>
  );
}
