import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/axios";
import type {
  SendingSettings,
  UpdateSendingSettingsDto,
} from "@/types/sending-settings";

const SENDING_SETTINGS_KEY = ["sending-settings"] as const;

export const useSendingSettingsQuery = () => {
  return useQuery({
    queryKey: SENDING_SETTINGS_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<SendingSettings>(
        "/sending-settings",
        // The page works without them, so an API that does not know them yet is no error for the user.
        { skipErrorToastFor: [404] },
      );
      return data;
    },
  });
};

export const useUpdateSendingSettingsMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: UpdateSendingSettingsDto) => {
      const { data } = await apiClient.patch<SendingSettings>(
        "/sending-settings",
        dto,
      );
      return data;
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(SENDING_SETTINGS_KEY, settings);
    },
  });
};
