import { api } from "@/services/api/client";

export const checkHealth = async () => {
  const response = await api.get("/healthcheck", { timeout: 8000 });
  return response.data;
};
