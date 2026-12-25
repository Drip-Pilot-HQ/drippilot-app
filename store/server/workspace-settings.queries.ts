import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/axios";
import type {
  UpdateWorkspaceSettingsDto,
  WorkspaceSettings,
} from "@/types/workspace-settings";

const WORKSPACE_SETTINGS_KEY = ["workspace-settings"] as const;
const PATH = "/workspace/settings";

export const useWorkspaceSettingsQuery = (enabled: boolean) => {
  return useQuery({
    queryKey: WORKSPACE_SETTINGS_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<WorkspaceSettings>(PATH);
      return data;
    },
    enabled,
  });
};

export const useUpdateWorkspaceSettingsMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dto: UpdateWorkspaceSettingsDto) => {
      const { data } = await apiClient.patch<WorkspaceSettings>(PATH, dto);
      return data;
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(WORKSPACE_SETTINGS_KEY, settings);
    },
  });
};
