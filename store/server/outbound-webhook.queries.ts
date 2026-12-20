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
  RedeliverRequest,
  Redelivery,
} from "@/types/outbound-webhook";

const KEYS = {
  list: ["outbound-webhooks", "list"] as const,
  deliveries: (id: string, status: DeliveryStatus | "all", page: number) =>
    ["outbound-webhooks", "deliveries", id, status, page] as const,
  redeliveries: (webhookId: string, deliveryId: string) =>
    ["outbound-webhooks", "redeliveries", webhookId, deliveryId] as const,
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
    // Faster while something is queued or sending (e.g. a manual redelivery), so its result shows up quickly.
    refetchInterval: (query) =>
      query.state.data?.data.some(
        (d) => d.status === "pending" || d.status === "in_progress",
      )
        ? 3_000
        : 15_000,
  });
};

/** Redeliver errors the dialog explains inline (so no global toast): rate limit, Unsubscribed list unavailable. */
export const REDELIVER_INLINE_ERROR_STATUSES = [429, 503] as const;

export const useRedeliverMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      webhookId,
      deliveryId,
      request,
    }: {
      webhookId: string;
      deliveryId: string;
      request: RedeliverRequest;
    }) => {
      const { data } = await apiClient.post<{
        message: string;
        redeliveryId: string;
      }>(
        `/outbound-webhooks/${webhookId}/deliveries/${deliveryId}/redeliver`,
        request,
        { skipErrorToastFor: REDELIVER_INLINE_ERROR_STATUSES },
      );
      return data;
    },
    onSettled: (_data, _error, { webhookId, deliveryId }) =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["outbound-webhooks", "deliveries", webhookId],
        }),
        queryClient.invalidateQueries({
          queryKey: KEYS.redeliveries(webhookId, deliveryId),
        }),
      ]),
  });
};

/** Manual redelivery history of one delivery, newest first. Loaded when the row is expanded. */
export const useDeliveryRedeliveriesQuery = (
  webhookId: string,
  deliveryId: string,
  enabled: boolean,
) => {
  return useQuery({
    queryKey: KEYS.redeliveries(webhookId, deliveryId),
    queryFn: async () => {
      const { data } = await apiClient.get<Redelivery[]>(
        `/outbound-webhooks/${webhookId}/deliveries/${deliveryId}/redeliveries`,
      );
      return data;
    },
    enabled,
  });
};
