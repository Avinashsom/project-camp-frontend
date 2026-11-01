import { FILE_RULES } from "@/constants";
import { formatFileSize } from "@/utils/format";

const ASSET_BASE = import.meta.env.VITE_ASSET_BASE_URL || "";

// Uploaded files are stored by the backend as "/images/<name>"
export const assetUrl = (path) => {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  return `${ASSET_BASE}${path}`;
};

// Mirrors the backend multer rules so people get instant feedback.
// Returns an error message, or "" when everything is fine.
export const validateFiles = (files) => {
  if (files.length > FILE_RULES.maxFiles) {
    return `You can upload at most ${FILE_RULES.maxFiles} files at a time.`;
  }
  for (const file of files) {
    if (!FILE_RULES.allowedTypes.includes(file.type)) {
      return `${file.name} is not supported. Use PNG, JPG, WEBP or PDF files.`;
    }
    if (file.size > FILE_RULES.maxSizeBytes) {
      return `${file.name} is ${formatFileSize(file.size)}. Each file must be 5 MB or smaller.`;
    }
  }
  return "";
};
