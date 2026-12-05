import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { apiClient } from "@/lib/api/axios";
import {
  CreateSuppressionDto,
  PaginatedSuppressions,
  Suppression,
  SuppressionFilters,
} from "@/types/suppression";

const KEYS = {
  all: ["suppressions"] as const,
  list: (filters: SuppressionFilters, page: number, limit: number) =>
    ["suppressions", "list", filters, page, limit] as const,
};

/** Drops empty values so they are not sent as query params. */
function toParams(filters: SuppressionFilters): Record<string, string> {
  const params: Record<string, string> = {};
  for (const [key, value] of Object.entries(filters)) {
    if (typeof value === "string" && value.trim() !== "")
      params[key] = value.trim();
  }
  return params;
}

export const useSuppressionsQuery = (
  filters: SuppressionFilters,
  page: number,
  limit: number,
) => {
  return useQuery({
    queryKey: KEYS.list(filters, page, limit),
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedSuppressions>(
        "/suppressions",
        {
          params: { ...toParams(filters), page, limit },
        },
      );
      return data;
    },
    placeholderData: keepPreviousData,
  });
};

export const useCreateSuppressionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: CreateSuppressionDto) => {
      const { data } = await apiClient.post<Suppression & { created: boolean }>(
        "/suppressions",
        dto,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.all }),
  });
};

export const useRemoveSuppressionMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason: string }) => {
      const { data } = await apiClient.post<Suppression>(
        `/suppressions/${id}/remove`,
        {
          reason,
          confirmNewConsent: true,
        },
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.all }),
  });
};

/** Downloads the CSV export (same filters as the table) with the user's auth headers. */
export async function downloadSuppressionsCsv(
  filters: SuppressionFilters,
): Promise<void> {
  const response = await apiClient.get<Blob>("/suppressions/export", {
    params: toParams(filters),
    responseType: "blob",
  });
  const url = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = url;
  link.download = `unsubscribed-contacts-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
