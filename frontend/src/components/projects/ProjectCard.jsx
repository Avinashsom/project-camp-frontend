import { Link } from "react-router-dom";
import { Users } from "lucide-react";
import { RoleBadge } from "@/components/ui/Badge";
import { formatDate } from "@/utils/format";

export default function ProjectCard({ project }) {
  return (
    <Link
      to={`/projects/${project._id}`}
      className="group flex flex-col rounded-xl border border-ink-200 bg-white p-5 transition-colors hover:border-spruce-500"
    >
      <div className="flex items-start justify-between gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-spruce-800 font-display text-lg font-semibold text-lantern-300"
          aria-hidden="true"
        >
          {project.name.charAt(0).toUpperCase()}
        </span>
        <RoleBadge role={project.role} />
      </div>
      <h3 className="mt-4 text-lg font-semibold group-hover:text-spruce-700">{project.name}</h3>
      <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm text-ink-500">
        {project.description || "No description yet."}
      </p>
      <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3 text-sm text-ink-500">
        <span className="inline-flex items-center gap-1.5">
          <Users className="h-4 w-4" aria-hidden="true" />
          {project.memberCount} {project.memberCount === 1 ? "member" : "members"}
        </span>
        <span>Created {formatDate(project.createdAt)}</span>
      </div>
    </Link>
  );
}
