import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { apiClient } from "@/lib/api/axios";
import type { SendingDomain, SendingDomains } from "@/types/assets";

const SENDING_DOMAINS_KEY = ["sending-domains"];

/** A workspace has one domain at most. */
export const useSendingDomainQuery = () =>
  useQuery({
    queryKey: SENDING_DOMAINS_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<SendingDomains>("/sending-domains");
      return data;
    },
    select: ({ isEnabled, domains }) => ({ isEnabled, domain: domains[0] }),
  });

export const useConnectDomainMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      const { data } = await apiClient.post<SendingDomain>("/sending-domains", {
        name,
      });
      return data;
    },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: SENDING_DOMAINS_KEY }),
  });
};

export const useCheckDomainMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.post<SendingDomain>(
        `/sending-domains/${id}/check`,
      );
      return data;
    },
    onSuccess: ({ name, dnsRecords }) => {
      queryClient.invalidateQueries({ queryKey: SENDING_DOMAINS_KEY });
      const isMissing =
        dnsRecords.length === 0 || dnsRecords.some(({ isFound }) => !isFound);
      if (isMissing) toast.info("Not all DNS records are found yet");
      else toast.success(`All DNS records of ${name} are found`);
    },
  });
};

export const useRemoveDomainMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/sending-domains/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SENDING_DOMAINS_KEY });
      queryClient.invalidateQueries({ queryKey: ["email-aliases"] });
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      toast.success("Domain removed");
    },
  });
};
