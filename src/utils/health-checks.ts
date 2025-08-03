import { APIClient } from "../api/client";
import { getPreferenceValues } from "@raycast/api";
import { ExtensionPreferences } from "../types";
import { APIResponse } from "../types";

const client = new APIClient();
const preferences = getPreferenceValues<ExtensionPreferences>();

export async function performHealthChecks() {
  const startTime = Date.now();
  const results = {
    apiHealthy: false,
    adminAccess: false,
    engineStatus: {} as Record<string, boolean>,
    responseTime: 0,
    timestamp: new Date().toISOString(),
    error: null as string | null,
  };

  try {
    // Check API health with timeout
    const healthPromise = client.get<APIResponse>("/health");
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Health check timeout')), 10000)
    );
    
    const health = await Promise.race([healthPromise, timeoutPromise]) as APIResponse;
    results.apiHealthy = health.success;
    
    if (results.apiHealthy) {
      // Check admin status if API is healthy
      try {
        const adminStatus = await client.get<APIResponse<{ is_admin: boolean }>>("/auth/me");
        results.adminAccess = adminStatus?.data?.is_admin || false;
      } catch (adminError) {
        console.warn("Admin check failed, but API is healthy:", adminError);
        results.adminAccess = false;
      }
      
      // Check individual engine availability
      const engineIds = ['numerology', 'tarot', 'biorhythm', 'iching', 'human_design'];
      const engineChecks = engineIds.map(async (engineId) => {
        try {
          const status = await client.get<APIResponse>(`/engines/${engineId}/status`);
          return { engineId, available: status.success };
        } catch {
          return { engineId, available: false };
        }
      });
      
      const engineResults = await Promise.allSettled(engineChecks);
      engineResults.forEach((result) => {
        if (result.status === 'fulfilled') {
          results.engineStatus[result.value.engineId] = result.value.available;
        }
      });
    }
    
    results.responseTime = Date.now() - startTime;
    return results;
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error("Health check failed:", error);
    results.error = errorMessage;
    results.responseTime = Date.now() - startTime;
    return results;
  }
}