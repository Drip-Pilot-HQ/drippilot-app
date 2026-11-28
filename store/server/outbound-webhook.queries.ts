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
  list: ["outbound-webhooks", "list"] as const,
  deliveries: (id: string, status: DeliveryStatus | "all", page: number) =>
    ["outbound-webhooks", "deliveries", id, status, page] as const,
};

export const useOutboundWebhooksQuery = () => {
  return useQuery({
    queryKey: KEYS.list,
    queryFn: async () => {
      const { data } =
        await apiClient.get<OutboundWebhook[]>("/outbound-webhooks");
      return data;
    },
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
