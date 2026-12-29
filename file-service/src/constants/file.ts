export const FILE_TYPE = {
  FILE: "file",
  FOLDER: "folder",
} as const;

export const UPLOAD_STATUS = {
  PENDING: "pending",
  UPLOADED: "uploaded",
  FAILED: "failed",
} as const;

export const FILE_TYPES = Object.values(FILE_TYPE);
export const UPLOAD_STATUSES = Object.values(UPLOAD_STATUS);
