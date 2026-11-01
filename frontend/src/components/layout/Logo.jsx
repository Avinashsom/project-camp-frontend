import { cn } from "@/utils/cn";

export default function Logo({ className, dark = false }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={dark ? "#12202B" : "#F4C430"} />
        <path d="M16 7 6 24h20L16 7Z" fill={dark ? "#F4C430" : "#0E2F2A"} />
        <path d="M16 15l-4 9h8l-4-9Z" fill={dark ? "#12202B" : "#F4C430"} />
      </svg>
      <span className="font-display text-xl font-semibold tracking-tight">Project Camp</span>
    </span>
  );
}
