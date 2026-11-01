import { STATUS_LABELS, TASK_STATUS } from "@/constants";
import { statusDotClass } from "@/components/ui/Badge";
import { cn } from "@/utils/cn";

// A trail-style bar built from the real task list of the project
export default function TaskProgress({ tasks = [] }) {
  const total = tasks.length;
  if (total === 0) {
    return <p className="text-sm text-ink-500">No tasks yet. Progress will show here once you add some.</p>;
  }

  const count = (status) => tasks.filter((t) => t.status === status).length;
  const done = count(TASK_STATUS.DONE);
  const inProgress = count(TASK_STATUS.IN_PROGRESS);
  const todo = count(TASK_STATUS.TODO);
  const percent = (n) => `${(n / total) * 100}%`;

  return (
    <div>
      <div
        className="flex h-2.5 overflow-hidden rounded-full bg-ink-100"
        role="img"
        aria-label={`${done} of ${total} tasks done, ${inProgress} in progress, ${todo} to do`}
      >
        <div className="bg-spruce-600" style={{ width: percent(done) }} />
        <div className="bg-lantern-400" style={{ width: percent(inProgress) }} />
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-600">
        {[
          [TASK_STATUS.DONE, done],
          [TASK_STATUS.IN_PROGRESS, inProgress],
          [TASK_STATUS.TODO, todo],
        ].map(([status, n]) => (
          <li key={status} className="inline-flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full", statusDotClass(status))} aria-hidden="true" />
            {n} {STATUS_LABELS[status].toLowerCase()}
          </li>
        ))}
      </ul>
    </div>
  );
}
