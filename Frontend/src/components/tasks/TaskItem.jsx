import { useEffect, useRef, useState } from "react";
import { format, isBefore, parseISO, startOfDay } from "date-fns";
import { AlertTriangle, CalendarIcon, Loader2, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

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
import { Calendar } from "@/components/ui/calendar";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { TASK_PRIORITIES } from "@/utils/constants";

const PRIORITY_STYLES = {
  LOW: { label: "Low", className: "border-border bg-muted text-muted-foreground" },
  MEDIUM: { label: "Medium", className: "border-warning-border bg-warning text-warning-foreground" },
  HIGH: { label: "High", className: "border-destructive/30 bg-destructive/15 text-destructive" },
};

function isTaskOverdue(dueDate, isDone) {
  if (!dueDate || isDone) return false;
  return isBefore(startOfDay(dueDate), startOfDay(new Date()));
}

function TaskMetaBadges({ listName, showListBadge, priorityConfig, parsedDueDate, isOverdue }) {
  if (!(showListBadge && listName) && !priorityConfig && !parsedDueDate) return null;

  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      {showListBadge && listName ? (
        <Badge variant="secondary" className="font-normal">
          {listName}
        </Badge>
      ) : null}

      {priorityConfig ? (
        <Badge variant="outline" className={priorityConfig.className}>
          {priorityConfig.label}
        </Badge>
      ) : null}

      {parsedDueDate ? (
        <span
          className={cn(
            "inline-flex items-center gap-1",
            isOverdue ? "font-medium text-destructive" : "text-muted-foreground",
          )}
        >
          {isOverdue ? (
            <>
              <AlertTriangle className="size-3.5" aria-hidden="true" />
              <span>Overdue · {format(parsedDueDate, "MMM d, yyyy")}</span>
            </>
          ) : (
            <>
              <CalendarIcon className="size-3.5" aria-hidden="true" />
              <span>{format(parsedDueDate, "MMM d, yyyy")}</span>
            </>
          )}
        </span>
      ) : null}
    </div>
  );
}

function TaskDueDatePopover({ taskTitle, selectedDate, onSelectDate }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={`Set due date for "${taskTitle}"`}
            title="Set due date"
          />
        }
      >
        <CalendarIcon className="size-4" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="end">
        <Calendar
          mode="single"
          selected={selectedDate ?? undefined}
          onSelect={(date) => {
            onSelectDate(date ? date.toISOString() : null);
            setOpen(false);
          }}
        />
        {selectedDate ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-1 w-full text-muted-foreground"
            onClick={() => {
              onSelectDate(null);
              setOpen(false);
            }}
          >
            Clear due date
          </Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

function TaskActionsMenu({ task, onStartEdit, onPriorityChange, onRequestDelete }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            aria-label={`Actions for "${task.title}"`}
          />
        }
      >
        <MoreHorizontal className="size-4" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onStartEdit}>
          <Pencil className="size-4" aria-hidden="true" />
          <span>Edit</span>
        </DropdownMenuItem>
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>Priority</DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup
              value={task.priority || TASK_PRIORITIES.MEDIUM}
              onValueChange={onPriorityChange}
            >
              <DropdownMenuRadioItem value={TASK_PRIORITIES.LOW}>Low</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value={TASK_PRIORITIES.MEDIUM}>Medium</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value={TASK_PRIORITIES.HIGH}>High</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onRequestDelete}>
          <Trash2 className="size-4" aria-hidden="true" />
          <span>Delete</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DeleteTaskDialog({ open, onOpenChange, taskTitle, isDeleting, onConfirm }) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete task?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete &ldquo;{taskTitle}&rdquo;? This action cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                <span>Deleting...</span>
              </>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function TaskItem({
  task,
  listName,
  showListBadge,
  onToggleDone,
  onUpdateTask,
  onDelete,
  isDeleting,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const editInputRef = useRef(null);

  useEffect(() => {
    if (isEditing) {
      editInputRef.current?.focus();
      editInputRef.current?.select();
    }
  }, [isEditing]);

  const startEditing = () => {
    setDraftTitle(task.title);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setDraftTitle(task.title);
    setIsEditing(false);
  };

  const saveTitle = () => {
    const trimmed = draftTitle.trim();
    if (!trimmed) {
      toast.error("Task title cannot be empty.");
      cancelEditing();
      return;
    }
    if (trimmed.length > 200) {
      toast.error("Task title must be at most 200 characters.");
      return;
    }
    setIsEditing(false);
    if (trimmed !== task.title) {
      onUpdateTask(task.id, { title: trimmed });
    }
  };

  const handleConfirmDelete = async () => {
    try {
      await onDelete(task.id);
      setConfirmOpen(false);
    } catch {
      // Error toast is handled by the mutation hook.
    }
  };

  const rawDate = task.due_date ? parseISO(task.due_date) : null;
  const parsedDueDate = rawDate && !Number.isNaN(rawDate.getTime()) ? rawDate : null;
  const isOverdue = isTaskOverdue(parsedDueDate, task.is_done);
  const priorityConfig = task.priority ? PRIORITY_STYLES[task.priority] : null;

  return (
    <li className="group flex items-start justify-between gap-3 rounded-xl border border-border bg-card px-3.5 py-3 transition-colors hover:bg-muted/30">
      <div className="flex min-w-0 flex-1 items-start gap-3 pt-0.5">
        <Checkbox
          className="mt-0.5"
          checked={task.is_done}
          onCheckedChange={(checked) => onToggleDone(task, Boolean(checked))}
          aria-label={`Mark "${task.title}" as ${task.is_done ? "incomplete" : "complete"}`}
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          {isEditing ? (
            <Input
              ref={editInputRef}
              value={draftTitle}
              onChange={(event) => setDraftTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  saveTitle();
                } else if (event.key === "Escape") {
                  event.preventDefault();
                  cancelEditing();
                }
              }}
              onBlur={saveTitle}
              aria-label="Edit task title"
              className="h-7 text-sm"
            />
          ) : (
            <p
              onDoubleClick={startEditing}
              title="Double-click to edit"
              className={cn(
                "cursor-text text-sm font-medium break-words",
                task.is_done ? "text-muted-foreground line-through" : "text-foreground",
              )}
            >
              {task.title}
            </p>
          )}

          <TaskMetaBadges
            listName={listName}
            showListBadge={showListBadge}
            priorityConfig={priorityConfig}
            parsedDueDate={parsedDueDate}
            isOverdue={isOverdue}
          />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <TaskDueDatePopover
          taskTitle={task.title}
          selectedDate={parsedDueDate}
          onSelectDate={(dueDate) => onUpdateTask(task.id, { due_date: dueDate })}
        />
        <TaskActionsMenu
          task={task}
          onStartEdit={startEditing}
          onPriorityChange={(priority) => onUpdateTask(task.id, { priority })}
          onRequestDelete={() => setConfirmOpen(true)}
        />
      </div>

      <DeleteTaskDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        taskTitle={task.title}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </li>
  );
}
