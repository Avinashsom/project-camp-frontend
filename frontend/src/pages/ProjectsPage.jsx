import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderPlus, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState, ErrorState, PageHeader, Skeleton } from "@/components/ui/Feedback";
import { Input, Select } from "@/components/ui/Field";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectFormModal from "@/components/projects/ProjectFormModal";
import { useProjects } from "@/hooks/useProjects";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "name", label: "Name A to Z" },
];

export default function ProjectsPage() {
  const navigate = useNavigate();
  const { data: projects, isLoading, isError, error, refetch } = useProjects();
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [createOpen, setCreateOpen] = useState(false);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = (projects || []).filter(
      (p) => !term || p.name.toLowerCase().includes(term) || p.description?.toLowerCase().includes(term),
    );
    if (sort === "name") return list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "oldest") return list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }, [projects, search, sort]);

  const hasProjects = (projects || []).length > 0;

  return (
    <>
      <PageHeader
        title="Projects"
        description="Everything you are part of, in one place."
        actions={
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>
            New project
          </Button>
        }
      />

      {hasProjects && (
        <div className="mb-5 flex flex-col gap-2 sm:flex-row">
          <div className="relative sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
            <Input aria-label="Search projects" placeholder="Search projects" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <Select aria-label="Sort projects" options={SORTS} value={sort} onChange={(e) => setSort(e.target.value)} className="sm:w-48" />
        </div>
      )}

      {isLoading && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      )}
      {isError && <ErrorState error={error} onRetry={refetch} />}

      {projects && !hasProjects && (
        <EmptyState
          icon={FolderPlus}
          title="You are not in any projects yet"
          description="Create a project to start planning, or ask an admin to add you to theirs."
          action={
            <Button icon={Plus} onClick={() => setCreateOpen(true)}>
              New project
            </Button>
          }
        />
      )}

      {hasProjects && visible.length === 0 && (
        <EmptyState icon={Search} title="No projects match your search" description="Try a different word." />
      )}

      {visible.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard key={project._id} project={project} />
          ))}
        </div>
      )}

      <ProjectFormModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(project) => project?._id && navigate(`/projects/${project._id}`)}
      />
    </>
  );
}
