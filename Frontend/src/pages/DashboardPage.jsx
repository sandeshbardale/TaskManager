import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { AppLayout } from "@/components/layout/AppLayout";
import { ListSidebar } from "@/components/lists/ListSidebar";
import { CreateTaskForm } from "@/components/tasks/CreateTaskForm";
import { Pagination } from "@/components/tasks/Pagination";
import { TaskFilters } from "@/components/tasks/TaskFilters";
import { TaskList } from "@/components/tasks/TaskList";
import { TaskSearch } from "@/components/tasks/TaskSearch";
import { TaskSort } from "@/components/tasks/TaskSort";
import { useDebounce } from "@/hooks/useDebounce";
import { useDeleteList, useLists } from "@/hooks/useLists";
import { useDeleteTask, useTasks, useUpdateTask } from "@/hooks/useTasks";
import { DEFAULT_PAGE_SIZE } from "@/utils/constants";

const VALID_STATUSES = new Set(["all", "active", "completed"]);
const VALID_SORTS = new Set(["created_at", "due_date", "priority"]);
const VALID_ORDERS = new Set(["asc", "desc"]);

export function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const createTaskInputRef = useRef(null);

  const listsQuery = useLists();
  const lists = useMemo(() => listsQuery.data ?? [], [listsQuery.data]);
  const deleteListMutation = useDeleteList();

  const rawListParam = searchParams.get("list");
  const status = VALID_STATUSES.has(searchParams.get("status"))
    ? searchParams.get("status")
    : "all";
  const urlSearch = searchParams.get("search") ?? "";
  const sortBy = VALID_SORTS.has(searchParams.get("sort_by"))
    ? searchParams.get("sort_by")
    : "created_at";
  const order = VALID_ORDERS.has(searchParams.get("order"))
    ? searchParams.get("order")
    : "desc";
  const parsedPage = Number(searchParams.get("page") || "1");
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [prevUrlSearch, setPrevUrlSearch] = useState(urlSearch);
  if (urlSearch !== prevUrlSearch) {
    setPrevUrlSearch(urlSearch);
    setSearchInput(urlSearch);
  }
  const debouncedSearch = useDebounce(searchInput, 300);

  // Sync debouncedSearch -> URL and reset page to 1
  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed === urlSearch) return;

    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set("search", trimmed);
    } else {
      next.delete("search");
    }
    next.delete("page");
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, searchParams, setSearchParams, urlSearch]);

  const selectedListId = useMemo(() => {
    if (rawListParam === "all") return null;
    if (rawListParam) {
      const parsed = Number(rawListParam);
      if (Number.isInteger(parsed) && parsed > 0) {
        return parsed;
      }
    }
    return null;
  }, [rawListParam]);

  useEffect(() => {
    if (listsQuery.isLoading || listsQuery.isError) return;
    if (rawListParam === "all") return;

    if (lists.length === 0) {
      if (rawListParam !== null) {
        const next = new URLSearchParams(searchParams);
        next.delete("list");
        setSearchParams(next, { replace: true });
      }
      return;
    }

    const exists = selectedListId !== null && lists.some((item) => item.id === selectedListId);
    if (!exists) {
      const next = new URLSearchParams(searchParams);
      next.set("list", String(lists[0].id));
      next.delete("page");
      setSearchParams(next, { replace: true });
    }
  }, [lists, listsQuery.isError, listsQuery.isLoading, rawListParam, searchParams, selectedListId, setSearchParams]);

  const updateQueryParams = (updates, { resetPage = true } = {}) => {
    const next = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === undefined || value === "") {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    }
    if (resetPage) {
      next.delete("page");
    }
    setSearchParams(next);
  };

  const handleSelectList = (listId) => {
    updateQueryParams({ list: listId === null ? "all" : String(listId) });
    setMobileMenuOpen(false);
  };

  const handleDeleteList = async (listId) => {
    await deleteListMutation.mutateAsync(listId);
  };

  const taskQueryParams = useMemo(() => {
    const params = {
      status,
      sort_by: sortBy,
      order,
      page,
      page_size: DEFAULT_PAGE_SIZE,
    };
    if (selectedListId !== null) params.list_id = selectedListId;
    if (urlSearch) params.search = urlSearch;
    return params;
  }, [order, page, selectedListId, sortBy, status, urlSearch]);

  const tasksQuery = useTasks(taskQueryParams);
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();

  const listMap = useMemo(() => {
    const map = new Map();
    for (const item of lists) {
      map.set(item.id, item.name);
    }
    return map;
  }, [lists]);

  const selectedList = useMemo(
    () => lists.find((item) => item.id === selectedListId) ?? null,
    [lists, selectedListId],
  );

  const pageTitle = selectedList ? selectedList.name : "All tasks";
  const taskData = tasksQuery.data;
  const tasks = taskData?.items ?? [];

  const handleToggleDone = (task, isDone) => {
    updateTaskMutation.mutate({
      taskId: task.id,
      updates: { is_done: isDone },
    });
  };

  const handleUpdateTask = (taskId, updates) => {
    updateTaskMutation.mutate({ taskId, updates });
  };

  const handleDeleteTask = async (taskId) => {
    await deleteTaskMutation.mutateAsync(taskId);
  };

  const sidebarContent = (
    <ListSidebar
      lists={lists}
      isLoading={listsQuery.isLoading}
      isError={listsQuery.isError}
      error={listsQuery.error}
      onRetry={() => listsQuery.refetch()}
      selectedListId={selectedListId}
      onSelectList={handleSelectList}
      onDeleteList={handleDeleteList}
      isDeleting={deleteListMutation.isPending}
    />
  );

  return (
    <AppLayout
      sidebar={sidebarContent}
      mobileMenuOpen={mobileMenuOpen}
      onMobileMenuOpenChange={setMobileMenuOpen}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {pageTitle}
            </h1>
            <p className="text-sm text-muted-foreground">
              {tasksQuery.isLoading
                ? "Loading tasks..."
                : `${taskData?.total ?? tasks.length} ${
                    (taskData?.total ?? tasks.length) === 1 ? "task" : "tasks"
                  }`}
            </p>
          </div>
        </div>

        <CreateTaskForm
          lists={lists}
          selectedListId={selectedListId}
          inputRef={createTaskInputRef}
        />

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <TaskFilters
            status={status}
            onStatusChange={(nextStatus) =>
              updateQueryParams({ status: nextStatus === "all" ? null : nextStatus })
            }
          />

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <TaskSearch value={searchInput} onChange={setSearchInput} />
            <TaskSort
              sortBy={sortBy}
              order={order}
              onSortByChange={(nextSort) =>
                updateQueryParams({
                  sort_by: nextSort === "created_at" ? null : nextSort,
                })
              }
              onOrderToggle={() =>
                updateQueryParams({ order: order === "asc" ? "desc" : "asc" })
              }
            />
          </div>
        </div>

        <TaskList
          tasks={tasks}
          listMap={listMap}
          showListBadge={selectedListId === null}
          isLoading={tasksQuery.isLoading}
          isError={tasksQuery.isError}
          error={tasksQuery.error}
          onRetry={() => tasksQuery.refetch()}
          onToggleDone={handleToggleDone}
          onUpdateTask={handleUpdateTask}
          onDeleteTask={handleDeleteTask}
          deletingTaskId={
            deleteTaskMutation.isPending ? deleteTaskMutation.variables : null
          }
          hasLists={lists.length > 0}
          searchQuery={urlSearch}
          statusFilter={status}
          onClearSearch={() => {
            setSearchInput("");
            updateQueryParams({ search: null });
          }}
          onResetStatus={() => updateQueryParams({ status: null })}
          onFocusCreateTask={() => createTaskInputRef.current?.focus()}
          onOpenListsMenu={lists.length === 0 ? () => setMobileMenuOpen(true) : undefined}
        />

        <Pagination
          page={taskData?.page ?? page}
          pages={taskData?.pages ?? 0}
          total={taskData?.total ?? 0}
          onPageChange={(nextPage) =>
            updateQueryParams({ page: nextPage <= 1 ? null : nextPage }, { resetPage: false })
          }
        />
      </div>
    </AppLayout>
  );
}
