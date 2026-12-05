import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/axios";
import {
  AcceptedAcknowledgment,
  ConsentStatus,
  CurrentAcknowledgments,
} from "@/types/consent";

const KEYS = {
  acknowledgments: ["consent", "acknowledgments"] as const,
  status: ["consent", "status"] as const,
};

/** The exact texts the backend will record. Cached for the session (texts only change with a deploy). */
export const useAcknowledgmentsQuery = () => {
  return useQuery({
    queryKey: KEYS.acknowledgments,
    queryFn: async () => {
      const { data } = await apiClient.get<CurrentAcknowledgments>(
        "/consent/acknowledgments/current",
      );
      return data;
    },
    staleTime: Infinity,
  });
};

export const useConsentStatusQuery = (enabled = true) => {
  return useQuery({
    queryKey: KEYS.status,
    queryFn: async () => {
      const { data } = await apiClient.get<ConsentStatus>("/consent/status");
      return data;
    },
    enabled,
  });
};

export const useAcceptApiAcknowledgmentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (version: string) => {
      const { data } = await apiClient.post<AcceptedAcknowledgment>(
        "/consent/api-acknowledgment",
        { accepted: true, version },
      );
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEYS.status }),
  });
};

export const useAcceptLeadSourceAcknowledgmentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      sourceId,
      version,
    }: {
      sourceId: string;
      version: string;
    }) => {
      const { data } = await apiClient.post<AcceptedAcknowledgment>(
        `/lead-sources/${sourceId}/consent-acknowledgment`,
        { accepted: true, version },
      );
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["lead-sources"] }),
  });
};

export const useAcknowledgeOutboundWebhookMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      webhookId,
      version,
    }: {
      webhookId: string;
      version: string;
    }) => {
      const { data } = await apiClient.post<AcceptedAcknowledgment>(
        `/outbound-webhooks/${webhookId}/acknowledge`,
        { accepted: true, version },
      );
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["outbound-webhooks"] }),
  });
};
