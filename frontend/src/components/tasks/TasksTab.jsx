import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, LayoutGrid, List, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/Feedback";
import { Input, Select } from "@/components/ui/Field";
import { Avatar } from "@/components/ui/Avatar";
import { StatusBadge, statusDotClass } from "@/components/ui/Badge";
import TaskCard from "@/components/tasks/TaskCard";
import TaskFormModal from "@/components/tasks/TaskFormModal";
import { AttachmentCount } from "@/components/tasks/AttachmentList";
import { useTasks, useUpdateTask } from "@/hooks/useTasks";
import { STATUS_LABELS, STATUS_OPTIONS } from "@/constants";
import { cn } from "@/utils/cn";
import { displayName, formatDate } from "@/utils/format";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title A to Z" },
];

const sortTasks = (tasks, sort) => {
  const list = [...tasks];
  if (sort === "oldest") return list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  if (sort === "title") return list.sort((a, b) => a.title.localeCompare(b.title));
  return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
};

function ViewToggle({ view, onChange }) {
  const options = [
    { id: "board", label: "Board", icon: LayoutGrid },
    { id: "list", label: "List", icon: List },
  ];
  return (
    <div className="inline-flex rounded-lg border border-ink-200 bg-white p-0.5" role="group" aria-label="View">
      {options.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          aria-pressed={view === id}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
            view === id ? "bg-spruce-800 text-white" : "text-ink-600 hover:bg-ink-100",
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}

export default function TasksTab({ projectId, canManage }) {
  const [view, setView] = useState("board");
  const [status, setStatus] = useState("all"); // list view uses the backend ?status= filter
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [formOpen, setFormOpen] = useState(false);

  const { data, isLoading, isError, error, refetch } = useTasks(projectId, view === "list" ? status : "all");
  const updateTask = useUpdateTask(projectId);

  const tasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    const matches = (data || []).filter(
      (task) => !term || task.title.toLowerCase().includes(term) || task.description?.toLowerCase().includes(term),
    );
    return sortTasks(matches, sort);
  }, [data, search, sort]);

  const changeStatus = (taskId, next) => updateTask.mutate({ taskId, payload: { status: next } });
  const pendingId = updateTask.isPending ? updateTask.variables?.taskId : null;

  const hasAnyTasks = (data || []).length > 0;

  return (
    <section>
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2 sm:flex-row">
          <div className="relative sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <Input aria-label="Search tasks" placeholder="Search tasks" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select aria-label="Sort tasks" options={SORTS} value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-44" />
          {view === "list" && (
            <Select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="sm:w-40"
            >
              <option value="all">All statuses</option>
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ViewToggle view={view} onChange={setView} />
          {canManage && (
            <Button icon={Plus} onClick={() => setFormOpen(true)}>
              New task
            </Button>
          )}
        </div>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      )}
      {isError && <ErrorState error={error} onRetry={refetch} />}

      {data && !hasAnyTasks && status === "all" && (
        <EmptyState
          icon={ClipboardList}
          title="No tasks yet"
          description={canManage ? "Create the first task to get this project moving." : "Tasks added by project admins will show up here."}
          action={
            canManage && (
              <Button icon={Plus} onClick={() => setFormOpen(true)}>
                New task
              </Button>
            )
          }
        />
      )}

      {data && !hasAnyTasks && status !== "all" && (
        <EmptyState icon={ClipboardList} title={`No ${STATUS_LABELS[status].toLowerCase()} tasks`} description="Try another status filter." />
      )}

      {hasAnyTasks && tasks.length === 0 && (
        <EmptyState icon={Search} title="No tasks match your search" description="Try a different word." />
      )}

      {tasks.length > 0 && view === "board" && (
        <div className="grid gap-4 md:grid-cols-3">
          {STATUS_OPTIONS.map(({ value, label }) => {
            const column = tasks.filter((task) => task.status === value);
            return (
              <div key={value} className="rounded-xl bg-ink-100/70 p-3">
                <h3 className="mb-3 flex items-center gap-2 px-1 font-sans text-sm font-semibold text-ink-700">
                  <span className={cn("h-2 w-2 rounded-full", statusDotClass(value))} aria-hidden="true" />
                  {label}
                  <span className="font-normal text-ink-500">{column.length}</span>
                </h3>
                <div className="space-y-2.5">
                  {column.map((task) => (
                    <TaskCard
                      key={task._id}
                      task={task}
                      projectId={projectId}
                      canManage={canManage}
                      onStatusChange={changeStatus}
                      statusPending={pendingId === task._id}
                    />
                  ))}
                  {column.length === 0 && <p className="px-1 py-4 text-center text-sm text-ink-400">Nothing here</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tasks.length > 0 && view === "list" && (
        <ul className="divide-y divide-ink-100 overflow-hidden rounded-xl border border-ink-200 bg-white">
          {tasks.map((task) => (
            <li key={task._id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:gap-4">
              <div className="min-w-0 flex-1">
                <Link to={`/projects/${projectId}/tasks/${task._id}`} className="font-semibold text-ink-900 hover:text-spruce-700">
                  {task.title}
                </Link>
                <p className="mt-0.5 text-sm text-ink-500">Created {formatDate(task.createdAt)}</p>
              </div>
              <span className="flex items-center gap-2 text-sm text-ink-600 sm:w-44">
                {task.assignedTo ? (
                  <>
                    <Avatar user={task.assignedTo} size="xs" />
                    <span className="truncate">{displayName(task.assignedTo)}</span>
                  </>
                ) : (
                  <span className="text-ink-400">Unassigned</span>
                )}
              </span>
              <AttachmentCount count={task.attachments?.length} />
              <StatusBadge status={task.status} />
            </li>
          ))}
        </ul>
      )}

      {canManage && <TaskFormModal open={formOpen} onClose={() => setFormOpen(false)} projectId={projectId} />}
    </section>
  );
}
