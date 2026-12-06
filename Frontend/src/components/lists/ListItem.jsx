import { useState } from "react";
import { Folder, Loader2, Trash2 } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ListItem({ list, isSelected, onSelect, onDelete, isDeleting }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleConfirmDelete = async () => {
    try {
      await onDelete(list.id);
      setConfirmOpen(false);
    } catch {
      // Error toast is handled by the mutation hook.
    }
  };

  return (
    <div
      className={cn(
        "group flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 transition-colors",
        isSelected
          ? "bg-accent text-accent-foreground"
          : "text-foreground hover:bg-muted/70",
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(list.id)}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-md px-1 py-0.5 text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-current={isSelected ? "page" : undefined}
      >
        <Folder
          className={cn(
            "size-4 shrink-0",
            isSelected ? "text-primary" : "text-muted-foreground",
          )}
          aria-hidden="true"
        />
        <span className="truncate">{list.name}</span>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        <Badge variant={isSelected ? "default" : "secondary"} className="tabular-nums">
          {list.task_count}
        </Badge>

        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          className="text-muted-foreground opacity-100 transition-opacity hover:text-destructive md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
          onClick={() => setConfirmOpen(true)}
          aria-label={`Delete list ${list.name}`}
          title={`Delete "${list.name}"`}
        >
          <Trash2 className="size-3.5" aria-hidden="true" />
        </Button>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{list.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this list and all {list.task_count}{" "}
              {list.task_count === 1 ? "task" : "tasks"} inside it. This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  <span>Deleting...</span>
                </>
              ) : (
                "Delete list"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
