import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateTask } from "@/hooks/useTasks";
import { cn } from "@/lib/utils";
import { TASK_PRIORITIES } from "@/utils/constants";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { taskSchema } from "@/utils/validators";

const PRIORITY_LABELS = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
};

export function CreateTaskForm({ lists, selectedListId, inputRef }) {
  const createTaskMutation = useCreateTask();
  const [pickerListId, setPickerListId] = useState("");
  const [priority, setPriority] = useState(TASK_PRIORITIES.MEDIUM);
  const [dueDate, setDueDate] = useState(undefined);
  const [calendarOpen, setCalendarOpen] = useState(false);

  const resolvedPickerListId = useMemo(() => {
    if (lists.length === 0) return "";
    if (pickerListId && lists.some((item) => String(item.id) === pickerListId)) {
      return pickerListId;
    }
    return String(lists[0].id);
  }, [lists, pickerListId]);

  const effectiveListId =
    selectedListId !== null
      ? selectedListId
      : resolvedPickerListId
        ? Number(resolvedPickerListId)
        : null;

  const hasLists = lists.length > 0;
  const isDisabled = !hasLists || createTaskMutation.isPending;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(taskSchema),
    defaultValues: { title: "" },
  });

  const { ref: formInputRef, ...titleFieldProps } = register("title");

  const onSubmit = async (values) => {
    if (!effectiveListId) {
      setError("title", { message: "Select or create a list first." });
      return;
    }

    try {
      await createTaskMutation.mutateAsync({
        title: values.title,
        list_id: effectiveListId,
        priority,
        due_date: dueDate ? dueDate.toISOString() : undefined,
      });
      reset();
      setDueDate(undefined);
      setPriority(TASK_PRIORITIES.MEDIUM);
    } catch (error) {
      setError("title", { message: getErrorMessage(error, "Could not add task.") });
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-2" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          ref={(node) => {
            formInputRef(node);
            if (inputRef) {
              inputRef.current = node;
            }
          }}
          type="text"
          placeholder={
            hasLists ? "Add a new task..." : "Create a list first to add tasks..."
          }
          aria-label="New task title"
          aria-invalid={Boolean(errors.title)}
          disabled={isDisabled}
          className="flex-1"
          {...titleFieldProps}
        />

        {selectedListId === null && hasLists ? (
          <Select value={resolvedPickerListId} onValueChange={setPickerListId}>
            <SelectTrigger className="w-full sm:w-40" aria-label="Target list">
              <SelectValue>
                {(val) =>
                  lists.find((l) => String(l.id) === String(val))?.name ?? "Choose list"
                }
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {lists.map((list) => (
                <SelectItem key={list.id} value={String(list.id)}>
                  {list.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <Select value={priority} onValueChange={setPriority} disabled={isDisabled}>
            <SelectTrigger className="w-28" aria-label="Task priority">
              <SelectValue>{(val) => PRIORITY_LABELS[val] ?? "Medium"}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TASK_PRIORITIES.LOW}>Low</SelectItem>
              <SelectItem value={TASK_PRIORITIES.MEDIUM}>Medium</SelectItem>
              <SelectItem value={TASK_PRIORITIES.HIGH}>High</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1">
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isDisabled}
                    className={cn(
                      "justify-start font-normal",
                      !dueDate && "text-muted-foreground",
                    )}
                    aria-label="Select due date"
                  />
                }
              >
                <CalendarIcon className="size-4" aria-hidden="true" />
                <span>{dueDate ? format(dueDate, "MMM d") : "Due date"}</span>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  mode="single"
                  selected={dueDate}
                  onSelect={(date) => {
                    setDueDate(date);
                    setCalendarOpen(false);
                  }}
                />
              </PopoverContent>
            </Popover>

            {dueDate ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setDueDate(undefined)}
                aria-label="Clear due date"
                title="Clear due date"
              >
                <X className="size-3.5" aria-hidden="true" />
              </Button>
            ) : null}
          </div>

          <Button type="submit" disabled={isDisabled || !effectiveListId}>
            {createTaskMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="size-4" aria-hidden="true" />
            )}
            <span>Add task</span>
          </Button>
        </div>
      </div>

      {errors.title ? (
        <p className="text-xs text-destructive">{errors.title.message}</p>
      ) : null}
    </form>
  );
}
