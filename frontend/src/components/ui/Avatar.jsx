import { useState } from "react";
import { cn } from "@/utils/cn";
import { assetUrl } from "@/utils/files";
import { getInitials } from "@/utils/format";

const sizes = {
  xs: "h-6 w-6 text-[10px]",
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-16 w-16 text-xl",
};

export function Avatar({ user, size = "md", className }) {
  const [failed, setFailed] = useState(false);
  const name = user?.fullName || user?.username || "?";
  const url = user?.avatar?.url;
  // The backend ships a placeholder avatar URL; skip it and show initials instead
  const usable = url && !url.includes("www.anyurl") && !failed;

  if (usable) {
    return (
      <img
        src={assetUrl(url)}
        alt=""
        onError={() => setFailed(true)}
        className={cn("shrink-0 rounded-full object-cover", sizes[size], className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-spruce-100 font-semibold text-spruce-800",
        sizes[size],
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}
