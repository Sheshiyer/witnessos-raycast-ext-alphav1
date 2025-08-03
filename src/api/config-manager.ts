/**
 * Centralized Configuration Manager for WitnessOS API Client
 * Eliminates hardcoded URLs, tokens, and provides environment-specific settings
 */

import { getPreferenceValues } from "@raycast/api";
import { ExtensionPreferences } from "../types";

export interface APIEndpoints {
  engineProxy: string;
  mainAPI: string;
  railwayAPI: string;
  fallbackAPI?: string;
}

export interface AuthConfig {
  apiToken: string;
  adminToken: string;
  adminEmail: string;
  jwtToken?: string;
}

export interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  retryableStatusCodes: number[];
}

export interface CacheConfig {
  defaultTTL: number;
  maxMemoryEntries: number;
  cleanupInterval: number;
  engineTTLs: Record<string, number>;
}

export interface APIConfiguration {
  endpoints: APIEndpoints;
  auth: AuthConfig;
  timeout: number;
  retry: RetryConfig;
  cache: CacheConfig;
  enableMockFallback: boolean;
  enableRequestLogging: boolean;
}

/**
 * Centralized configuration manager for all API clients
 */
export class ConfigManager {
  private static instance: ConfigManager;
  private config: APIConfiguration;
  private preferences: ExtensionPreferences;

  private constructor() {
    this.preferences = getPreferenceValues<ExtensionPreferences>();
    this.config = this.buildConfiguration();
  }

  public static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  private buildConfiguration(): APIConfiguration {
    return {
      endpoints: {
        engineProxy: "https://witnessos-engine-proxy.sheshnarayan-iyer.workers.dev",
        mainAPI: this.preferences.apiBaseUrl || "https://api.witnessos.space",
        railwayAPI: "https://webshore-witnessos-aleph-production.up.railway.app",
        fallbackAPI: "https://witnessos-backup.sheshnarayan-iyer.workers.dev"
      },
      auth: {
        apiToken: this.preferences.apiToken || "",
        adminToken: "",
        adminEmail: ""
      },
      timeout: 30000, // 30 seconds
      retry: {
        maxRetries: 3,
        baseDelay: 1000,
        maxDelay: 10000,
        retryableStatusCodes: [408, 429, 500, 502, 503, 504]
      },
      cache: {
        defaultTTL: 15, // 15 minutes
        maxMemoryEntries: 100,
        cleanupInterval: 300000, // 5 minutes
        engineTTLs: {
          numerology: 60, // 1 hour - stable calculations
          human_design: 60, // 1 hour - stable calculations
          biorhythm: 5, // 5 minutes - daily changes
          tarot: 1, // 1 minute - fresh readings
          iching: 1, // 1 minute - fresh readings
          astrology: 30, // 30 minutes - moderate changes
          vedic: 30, // 30 minutes - moderate changes
          enneagram: 60, // 1 hour - stable personality
          gene_keys: 60, // 1 hour - stable calculations
          vimshottari: 60 // 1 hour - stable calculations
        }
      },
      enableMockFallback: true,
      enableRequestLogging: process.env.NODE_ENV === "development"
    };
  }

  /**
   * Get complete configuration
   */
  getConfig(): APIConfiguration {
    return { ...this.config };
  }

  /**
   * Get API endpoints
   */
  getEndpoints(): APIEndpoints {
    return { ...this.config.endpoints };
  }

  /**
   * Get authentication configuration
   */
  getAuthConfig(): AuthConfig {
    return { ...this.config.auth };
  }

  /**
   * Get retry configuration
   */
  getRetryConfig(): RetryConfig {
    return { ...this.config.retry };
  }

  /**
   * Get cache configuration
   */
  getCacheConfig(): CacheConfig {
    return { ...this.config.cache };
  }

  /**
   * Get engine-specific cache TTL
   */
  getEngineTTL(engine: string): number {
    return this.config.cache.engineTTLs[engine] || this.config.cache.defaultTTL;
  }

  /**
   * Check if status code is retryable
   */
  isRetryableStatus(statusCode: number): boolean {
    return this.config.retry.retryableStatusCodes.includes(statusCode);
  }

  /**
   * Get primary endpoint for engine operations
   */
  getPrimaryEndpoint(): string {
    return this.config.endpoints.engineProxy;
  }

  /**
   * Get fallback endpoint
   */
  getFallbackEndpoint(): string {
    return this.config.endpoints.fallbackAPI || this.config.endpoints.mainAPI;
  }

  /**
   * Update configuration (for testing or runtime changes)
   */
  updateConfig(updates: Partial<APIConfiguration>): void {
    this.config = { ...this.config, ...updates };
  }

  /**
   * Reset to default configuration
   */
  resetConfig(): void {
    this.config = this.buildConfiguration();
  }

  /**
   * Get request headers for authentication
   */
  getAuthHeaders(useAdminMode: boolean = true): Record<string, string> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${this.config.auth.apiToken}`
    };

    if (useAdminMode) {
      headers["X-User-Email"] = this.config.auth.adminEmail;
      headers["X-Admin-Mode"] = "true";
    }

    return headers;
  }

  /**
   * Validate configuration
   */
  validateConfig(): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!this.config.auth.apiToken) {
      errors.push("API token is required");
    }

    if (!this.config.endpoints.engineProxy) {
      errors.push("Engine proxy endpoint is required");
    }

    if (this.config.timeout < 1000) {
      errors.push("Timeout must be at least 1000ms");
    }

    if (this.config.retry.maxRetries < 0) {
      errors.push("Max retries cannot be negative");
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

// Singleton instance export
export const configManager = ConfigManager.getInstance();