import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useAccountStore } from "@/store/client/useAccountStore";
import type { Workspace } from "@/types/account";

/** The only way into another workspace: everything that is loaded belongs to the one before. */
export function useOpenWorkspace() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const setActiveWorkspace = useAccountStore((s) => s.setActiveWorkspace);

  return (workspace: Workspace) => {
    setActiveWorkspace(workspace);
    queryClient.clear();
    router.push("/dashboard");
  };
}
