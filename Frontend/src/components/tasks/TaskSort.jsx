import { ArrowDownWideNarrow, ArrowUpNarrowWide } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TASK_SORT_OPTIONS } from "@/utils/constants";

export function TaskSort({ sortBy, order, onSortByChange, onOrderToggle }) {
  const isAsc = order === "asc";

  return (
    <div className="flex items-center gap-1.5">
      <Select value={sortBy} onValueChange={onSortByChange}>
        <SelectTrigger className="w-36" aria-label="Sort tasks by">
          <SelectValue>
            {(val) =>
              TASK_SORT_OPTIONS.find((opt) => opt.value === val)?.label ?? "Sort by"
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {TASK_SORT_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        type="button"
        variant="outline"
        size="icon"
        onClick={onOrderToggle}
        aria-label={isAsc ? "Sort descending" : "Sort ascending"}
        title={isAsc ? "Ascending (click for descending)" : "Descending (click for ascending)"}
      >
        {isAsc ? (
          <ArrowUpNarrowWide className="size-4" aria-hidden="true" />
        ) : (
          <ArrowDownWideNarrow className="size-4" aria-hidden="true" />
        )}
      </Button>
    </div>
  );
}
