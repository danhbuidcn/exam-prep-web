import { config } from "@/lib/config";
import { createApiClient } from "@/lib/apiClient";

export const api = createApiClient({ baseUrl: config.apiUrl, getToken: async () => null });
