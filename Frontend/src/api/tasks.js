import apiClient from "@/api/client";
import { DEFAULT_PAGE_SIZE } from "@/utils/constants";

const PRIORITY_RANK = {
  LOW: 1,
  MEDIUM: 2,
  HIGH: 3,
};

function applyClientFallback(items, params) {
  let result = [...items];

  if (params.status === "active") {
    result = result.filter((task) => !task.is_done);
  } else if (params.status === "completed") {
    result = result.filter((task) => task.is_done);
  }

  if (params.search) {
    const query = params.search.trim().toLowerCase();
    if (query) {
      result = result.filter((task) => task.title.toLowerCase().includes(query));
    }
  }

  const sortBy = params.sort_by || "created_at";
  const order = params.order === "asc" ? 1 : -1;

  result.sort((a, b) => {
    if (sortBy === "due_date") {
      if (!a.due_date && !b.due_date) return 0;
      if (!a.due_date) return 1;
      if (!b.due_date) return -1;
      return (new Date(a.due_date).getTime() - new Date(b.due_date).getTime()) * order;
    }

    if (sortBy === "priority") {
      const rankA = PRIORITY_RANK[a.priority] ?? 2;
      const rankB = PRIORITY_RANK[b.priority] ?? 2;
      return (rankA - rankB) * order;
    }

    return (new Date(a.created_at).getTime() - new Date(b.created_at).getTime()) * order;
  });

  const pageSize = params.page_size || DEFAULT_PAGE_SIZE;
  const total = result.length;
  const pages = total > 0 ? Math.ceil(total / pageSize) : 0;
  const page = Math.min(Math.max(params.page || 1, 1), Math.max(pages, 1));
  const start = (page - 1) * pageSize;

  return {
    items: result.slice(start, start + pageSize),
    total,
    page,
    page_size: pageSize,
    pages,
  };
}

function normalizeTasksResponse(data, params = {}) {
  const page = params.page || 1;
  const pageSize = params.page_size || DEFAULT_PAGE_SIZE;

  if (Array.isArray(data)) {
    return applyClientFallback(data, { ...params, page, page_size: pageSize });
  }

  return {
    items: Array.isArray(data?.items) ? data.items : [],
    total: typeof data?.total === "number" ? data.total : 0,
    page: typeof data?.page === "number" ? data.page : page,
    page_size: typeof data?.page_size === "number" ? data.page_size : pageSize,
    pages: typeof data?.pages === "number" ? data.pages : 0,
  };
}

export async function getTasks(params = {}) {
  const queryParams = {};
  if (params.list_id != null) queryParams.list_id = params.list_id;
  if (params.status && params.status !== "all") queryParams.status = params.status;
  if (params.search) queryParams.search = params.search;
  if (params.sort_by) queryParams.sort_by = params.sort_by;
  if (params.order) queryParams.order = params.order;
  if (params.page != null) queryParams.page = params.page;
  if (params.page_size != null) queryParams.page_size = params.page_size;

  const { data } = await apiClient.get("/tasks", { params: queryParams });
  return normalizeTasksResponse(data, params);
}

export async function createTask({ title, list_id, due_date, priority }) {
  const payload = { title, list_id };
  if (due_date !== undefined && due_date !== null) {
    payload.due_date = due_date;
  }
  if (priority !== undefined && priority !== null) {
    payload.priority = priority;
  }

  const { data } = await apiClient.post("/tasks", payload);
  return data;
}

export async function updateTask(taskId, updates) {
  const { data } = await apiClient.patch(`/tasks/${taskId}`, updates);
  return data;
}

export async function deleteTask(taskId) {
  await apiClient.delete(`/tasks/${taskId}`);
}
