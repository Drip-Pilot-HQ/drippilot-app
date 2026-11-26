import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/axios";
import {
  OutboundWebhook,
  OutboundWebhookCreated,
  CreateOutboundWebhookDto,
  UpdateOutboundWebhookDto,
  TestSendResult,
  DeliveryStatus,
  PaginatedDeliveries,
} from "@/types/outbound-webhook";

const KEYS = {
  availability: ["outbound-webhooks", "availability"] as const,
  list: ["outbound-webhooks", "list"] as const,
  deliveries: (id: string, status: DeliveryStatus | "all", page: number) =>
    ["outbound-webhooks", "deliveries", id, status, page] as const,
};

/**
 * Whether the feature is enabled for the active workspace. Any non-2xx answer
 * (including an older backend without this route) is treated as "off" and does
 * not surface an error toast, so the section simply stays hidden.
 */
export const useOutboundWebhooksAvailabilityQuery = () => {
  return useQuery({
    queryKey: KEYS.availability,
    queryFn: async () => {
      const response = await apiClient.get<{ enabled: boolean }>(
        "/outbound-webhooks/availability",
        {
          validateStatus: () => true,
        },
      );
      return (
        response.status >= 200 &&
        response.status < 300 &&
        response.data?.enabled === true
      );
    },
    staleTime: 5 * 60_000,
  });
};

export const useOutboundWebhooksQuery = (enabled: boolean) => {
  return useQuery({
    queryKey: KEYS.list,
    queryFn: async () => {
      const { data } =
        await apiClient.get<OutboundWebhook[]>("/outbound-webhooks");
      return data;
    },
    enabled,
  });
};

export const useCreateOutboundWebhookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: CreateOutboundWebhookDto) => {
      const { data } = await apiClient.post<OutboundWebhookCreated>(
        "/outbound-webhooks",
        dto,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.list }),
  });
};

export const useUpdateOutboundWebhookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      dto,
    }: {
      id: string;
      dto: UpdateOutboundWebhookDto;
    }) => {
      const { data } = await apiClient.patch<OutboundWebhook>(
        `/outbound-webhooks/${id}`,
        dto,
      );
      return data;
    },
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: KEYS.list });
      queryClient.invalidateQueries({
        queryKey: ["outbound-webhooks", "deliveries", id],
      });
    },
  });
};

export const useDeleteOutboundWebhookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/outbound-webhooks/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.list }),
  });
};

export const useRevealOutboundSecretMutation = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.get<{ secret: string }>(
        `/outbound-webhooks/${id}/secret`,
      );
      return data.secret;
    },
  });
};

export const useRegenerateOutboundSecretMutation = () => {
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.post<{ secret: string }>(
        `/outbound-webhooks/${id}/regenerate-secret`,
      );
      return data.secret;
    },
  });
};

export const useTestOutboundWebhookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.post<TestSendResult>(
        `/outbound-webhooks/${id}/test`,
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.list }),
  });
};

export const useOutboundDeliveriesQuery = (
  webhookId: string,
  status: DeliveryStatus | "all",
  page: number,
  enabled: boolean,
) => {
  return useQuery({
    queryKey: KEYS.deliveries(webhookId, status, page),
    queryFn: async () => {
      const { data } = await apiClient.get<PaginatedDeliveries>(
        `/outbound-webhooks/${webhookId}/deliveries`,
        {
          params: { page, limit: 10, ...(status !== "all" ? { status } : {}) },
        },
      );
      return data;
    },
    enabled,
    refetchInterval: 15_000,
  });
};

export const useRedeliverMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      webhookId,
      deliveryId,
    }: {
      webhookId: string;
      deliveryId: string;
    }) => {
      await apiClient.post(
        `/outbound-webhooks/${webhookId}/deliveries/${deliveryId}/redeliver`,
      );
    },
    onSuccess: (_data, { webhookId }) =>
      queryClient.invalidateQueries({
        queryKey: ["outbound-webhooks", "deliveries", webhookId],
      }),
  });
};
