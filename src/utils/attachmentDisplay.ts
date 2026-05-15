import type { MessageAttachment } from "../type";

export function formatFileSize(size?: number) {
  if (!Number.isFinite(size)) {
    return "";
  }

  const units = ["B", "KB", "MB", "GB"];
  let value = size as number;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 2)}${units[unitIndex]}`;
}

export function getAttachmentName(attachment?: MessageAttachment | null) {
  return attachment?.name || "";
}

export function getAttachmentMetaText(attachment?: MessageAttachment | null) {
  if (!attachment) {
    return "";
  }

  const ext =
    attachment.name?.split(".").pop()?.toUpperCase() ||
    attachment.mimeType?.split("/").pop()?.toUpperCase() ||
    attachment.kind.toUpperCase();
  const size = formatFileSize(attachment.size);
  return [ext, size].filter(Boolean).join(" ");
}

export function getAttachmentIcon(attachment?: MessageAttachment | null) {
  if (attachment?.kind === "code") {
    return "mdi:code-tags";
  }

  if (attachment?.kind === "document") {
    return "vscode-icons:file-type-pdf2";
  }

  return "mdi:file-outline";
}
