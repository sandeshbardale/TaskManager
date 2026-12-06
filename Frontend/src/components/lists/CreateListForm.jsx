import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateList } from "@/hooks/useLists";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { listSchema } from "@/utils/validators";

export function CreateListForm({ onCreated }) {
  const createListMutation = useCreateList();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(listSchema),
    defaultValues: { name: "" },
  });

  const onSubmit = async (values) => {
    try {
      const created = await createListMutation.mutateAsync({ name: values.name });
      reset();
      onCreated?.(created);
    } catch (error) {
      if (error.response?.status === 409) {
        setError("name", { message: "A list with this name already exists." });
      } else {
        setError("name", { message: getErrorMessage(error, "Could not create list.") });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-1.5" noValidate>
      <div className="flex items-center gap-1.5">
        <Input
          type="text"
          placeholder="New list name..."
          aria-label="New list name"
          aria-invalid={Boolean(errors.name)}
          disabled={createListMutation.isPending}
          {...register("name")}
        />
        <Button
          type="submit"
          size="icon"
          variant="secondary"
          disabled={createListMutation.isPending}
          aria-label="Create list"
          title="Create list"
        >
          {createListMutation.isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Plus className="size-4" aria-hidden="true" />
          )}
        </Button>
      </div>
      {errors.name ? (
        <p className="text-xs text-destructive">{errors.name.message}</p>
      ) : null}
    </form>
  );
}
