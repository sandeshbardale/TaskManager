import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import * as listsApi from "@/api/lists";
import { getErrorMessage } from "@/utils/getErrorMessage";

export const LISTS_QUERY_KEY = ["lists"];

export function useLists() {
  return useQuery({
    queryKey: LISTS_QUERY_KEY,
    queryFn: listsApi.getLists,
  });
}

export function useCreateList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: listsApi.createList,
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY });
      toast.success(`List "${created.name}" created`);
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not create list."));
    },
  });
}

export function useDeleteList() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: listsApi.deleteList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LISTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
      toast.success("List deleted");
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, "Could not delete list."));
    },
  });
}
