import apiClient from "@/api/client";

export async function getLists() {
  const { data } = await apiClient.get("/lists");
  return data;
}

export async function createList({ name }) {
  const { data } = await apiClient.post("/lists", { name });
  return data;
}

export async function deleteList(listId) {
  await apiClient.delete(`/lists/${listId}`);
}
