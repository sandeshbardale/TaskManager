import { AlertCircle, CheckSquare, RotateCw, SearchX } from "lucide-react";

import { TaskItem } from "@/components/tasks/TaskItem";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function TaskList({
  tasks,
  listMap,
  showListBadge,
  isLoading,
  isError,
  error,
  onRetry,
  onToggleDone,
  onUpdateTask,
  onDeleteTask,
  deletingTaskId,
  hasLists,
  searchQuery,
  statusFilter,
  onClearSearch,
  onResetStatus,
  onFocusCreateTask,
  onOpenListsMenu,
}) {
  if (isLoading) {
    return (
      <div className="space-y-2.5" aria-label="Loading tasks">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-2">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{getErrorMessage(error, "Could not load tasks.")}</span>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          <RotateCw className="size-3.5" aria-hidden="true" />
          <span>Retry</span>
        </Button>
      </div>
    );
  }

  if (tasks.length === 0) {
    if (searchQuery) {
      return (
        <EmptyState
          icon={SearchX}
          title={`No tasks match '${searchQuery}'`}
          description="Try a different keyword or clear your search."
          actionLabel="Clear search"
          onAction={onClearSearch}
        />
      );
    }

    if (statusFilter && statusFilter !== "all") {
      return (
        <EmptyState
          icon={CheckSquare}
          title={`No ${statusFilter} tasks`}
          description="Try switching back to All to view your remaining tasks."
          actionLabel="Show all tasks"
          onAction={onResetStatus}
        />
      );
    }

    if (!hasLists) {
      return (
        <EmptyState
          icon={CheckSquare}
          title="No lists yet"
          description="Create a task list in the sidebar first, then add your tasks."
          actionLabel={onOpenListsMenu ? "Open lists" : undefined}
          onAction={onOpenListsMenu}
        />
      );
    }

    return (
      <EmptyState
        icon={CheckSquare}
        title="No tasks yet"
        description="Add your first task above to get started."
        actionLabel="Add a task"
        onAction={onFocusCreateTask}
      />
    );
  }

  return (
    <ul className="space-y-2" aria-label="Tasks">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          listName={listMap.get(task.list_id)}
          showListBadge={showListBadge}
          onToggleDone={onToggleDone}
          onUpdateTask={onUpdateTask}
          onDelete={onDeleteTask}
          isDeleting={deletingTaskId === task.id}
        />
      ))}
    </ul>
  );
}
