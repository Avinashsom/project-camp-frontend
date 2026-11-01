import { QueryClient, MutationCache } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getErrorMessage } from "@/utils/errors";

// Central place for mutation feedback:
//   meta.successMessage -> green toast on success
//   meta.silent         -> no error toast (the screen shows the error itself)
export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: (error, _variables, _context, mutation) => {
      if (mutation.meta?.silent || error?.sessionExpired) return;
      toast.error(getErrorMessage(error));
    },
    onSuccess: (_data, _variables, _context, mutation) => {
      const message = mutation.meta?.successMessage;
      if (message) toast.success(message);
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        const status = error?.response?.status;
        if (status && status < 500) return false; // 4xx will not fix itself
        return failureCount < 2;
      },
    },
  },
});
