import { Layers, RotateCw } from "lucide-react";

import { CreateListForm } from "@/components/lists/CreateListForm";
import { ListItem } from "@/components/lists/ListItem";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/utils/getErrorMessage";

export function ListSidebar({
  lists,
  isLoading,
  isError,
  error,
  onRetry,
  selectedListId,
  onSelectList,
  onDeleteList,
  isDeleting,
}) {
  const totalTasks = lists.reduce((sum, list) => sum + (list.task_count || 0), 0);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Lists
        </h2>
      </div>

      {isLoading ? (
        <div className="space-y-2" aria-label="Loading lists">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-4/5" />
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive"
        >
          <p>{getErrorMessage(error, "Failed to load lists.")}</p>
          <Button type="button" variant="outline" size="xs" onClick={onRetry}>
            <RotateCw className="size-3" aria-hidden="true" />
            <span>Retry</span>
          </Button>
        </div>
      ) : (
        <nav aria-label="Task lists" className="space-y-1">
          <button
            type="button"
            onClick={() => onSelectList(null)}
            className={cn(
              "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
              selectedListId === null
                ? "bg-accent text-accent-foreground"
                : "text-foreground hover:bg-muted/70",
            )}
            aria-current={selectedListId === null ? "page" : undefined}
          >
            <span className="flex items-center gap-2">
              <Layers
                className={cn(
                  "size-4",
                  selectedListId === null ? "text-primary" : "text-muted-foreground",
                )}
                aria-hidden="true"
              />
              <span>All tasks</span>
            </span>
            <Badge
              variant={selectedListId === null ? "default" : "secondary"}
              className="tabular-nums"
            >
              {totalTasks}
            </Badge>
          </button>

          {lists.length === 0 ? (
            <p className="px-2 py-3 text-xs text-muted-foreground">
              No lists yet. Create one below to start organizing tasks.
            </p>
          ) : (
            lists.map((list) => (
              <ListItem
                key={list.id}
                list={list}
                isSelected={selectedListId === list.id}
                onSelect={onSelectList}
                onDelete={onDeleteList}
                isDeleting={isDeleting}
              />
            ))
          )}
        </nav>
      )}

      <Separator />

      <CreateListForm onCreated={(created) => onSelectList(created.id)} />
    </div>
  );
}
