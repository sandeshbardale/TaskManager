import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TASK_STATUS_OPTIONS } from "@/utils/constants";

export function TaskFilters({ status, onStatusChange }) {
  return (
    <Tabs value={status} onValueChange={onStatusChange}>
      <TabsList aria-label="Filter tasks by status">
        {TASK_STATUS_OPTIONS.map((option) => (
          <TabsTrigger key={option.value} value={option.value}>
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
