import { FileText, Paperclip } from "lucide-react";
import { assetUrl } from "@/utils/files";
import { formatFileSize } from "@/utils/format";

export default function AttachmentList({ attachments = [] }) {
  if (attachments.length === 0) {
    return <p className="text-sm text-ink-500">No attachments.</p>;
  }
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {attachments.map((file, index) => {
        const isImage = file.mimetype?.startsWith("image/");
        const name = file.url.split("/").pop();
        return (
          <li key={`${file.url}-${index}`}>
            <a
              href={assetUrl(file.url)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-lg border border-ink-200 bg-white p-2.5 transition-colors hover:border-spruce-500"
            >
              {isImage ? (
                <img src={assetUrl(file.url)} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink-100 text-ink-600">
                  <FileText className="h-6 w-6" aria-hidden="true" />
                </span>
              )}
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink-900">{name}</span>
                <span className="text-xs text-ink-500">{formatFileSize(file.size)}</span>
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function AttachmentCount({ count }) {
  if (!count) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-ink-500" title={`${count} attachments`}>
      <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
      {count}
    </span>
  );
}
