export const TOKEN_STORAGE_KEY = "token";

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const TASK_STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
];

export const TASK_PRIORITIES = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
};

export const TASK_SORT_OPTIONS = [
  { value: "created_at", label: "Created" },
  { value: "due_date", label: "Due date" },
  { value: "priority", label: "Priority" },
];
