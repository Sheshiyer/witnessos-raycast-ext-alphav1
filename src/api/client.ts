// WitnessOS Raycast Extension - API Client
// HTTP client with authentication, retry logic, and error handling

import { showToast, Toast, getPreferenceValues } from "@raycast/api";
import { AuthManager, WitnessOSError } from "./auth";
import { ExtensionPreferences } from "../types";
import { API_CONFIG, ERROR_MESSAGES } from "../config/constants";

interface RequestConfig extends RequestInit {
  retries?: number;
  timeout?: number;
  skipAuth?: boolean;
}

/**
 * Core API client for WitnessOS with automatic authentication and retry logic
 */
export class APIClient {
  private baseUrl: string;
  private authManager: AuthManager;
  private defaultTimeout: number;
  private maxRetries: number;

  constructor() {
    const preferences = getPreferenceValues<ExtensionPreferences>();
    this.baseUrl = preferences.apiBaseUrl || API_CONFIG.BASE_URL;
    this.authManager = AuthManager.getInstance();
    this.defaultTimeout = API_CONFIG.TIMEOUT;
    this.maxRetries = API_CONFIG.MAX_RETRIES;
  }

  /**
   * Make HTTP request with automatic retry and authentication
   */
  async request<T>(
    endpoint: string,
    config: RequestConfig = {}
  ): Promise<T> {
    const {
      retries = this.maxRetries,
      timeout = this.defaultTimeout,
      skipAuth = false,
      ...requestConfig
    } = config;

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        // Get authentication token if needed
        let headers = { ...requestConfig.headers };
        
        if (!skipAuth) {
          const token = await this.authManager.getValidToken();
          headers = {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
            ...headers,
          };
        }

        // Set up request timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const response = await fetch(`${this.baseUrl}${endpoint}`, {
          ...requestConfig,
          headers,
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        // Handle authentication errors
        if (response.status === 401 && !skipAuth && attempt < retries) {
          try {
            await this.authManager.refreshToken();
            continue; // Retry with new token
          } catch (authError) {
            this.authManager.clearTokens();
            throw new WitnessOSError(
              ERROR_MESSAGES.AUTHENTICATION_FAILED,
              { statusCode: 401, originalError: authError }
            );
          }
        }

        // Handle rate limiting
        if (response.status === 429 && attempt < retries) {
          const retryAfter = parseInt(response.headers.get("Retry-After") || "1");
          await this.delay(retryAfter * 1000);
          continue;
        }

        // Handle other HTTP errors
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.message || 
            this.getErrorMessage(response.status) ||
            `HTTP ${response.status}: ${response.statusText}`;
          
          throw new WitnessOSError(errorMessage, {
            statusCode: response.status,
            context: errorData,
          });
        }

        // Parse successful response
        const data = await response.json();
        return data;

      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry on certain errors
        if (error instanceof WitnessOSError) {
          if (error.statusCode === 400 || error.statusCode === 404) {
            throw error; // Don't retry client errors
          }
        }

        // If this is the last attempt, throw the error
        if (attempt === retries) {
          break;
        }

        // Wait before retry with exponential backoff
        const backoffDelay = Math.min(1000 * Math.pow(2, attempt), 10000);
        await this.delay(backoffDelay);
      }
    }

    // Show error toast and throw
    if (lastError) {
      await showToast({
        style: Toast.Style.Failure,
        title: "API Request Failed",
        message: lastError.message,
      });
      throw lastError;
    }

    throw new WitnessOSError("Max retries exceeded");
  }

  /**
   * Delay execution for specified milliseconds
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get user-friendly error message for HTTP status codes
   */
  private getErrorMessage(statusCode: number): string | null {
    switch (statusCode) {
      case 400:
        return ERROR_MESSAGES.INVALID_INPUT;
      case 401:
        return ERROR_MESSAGES.AUTHENTICATION_FAILED;
      case 403:
        return "Access forbidden. Please check your permissions.";
      case 404:
        return "Resource not found. Please check the endpoint.";
      case 429:
        return ERROR_MESSAGES.RATE_LIMITED;
      case 500:
        return "Server error. Please try again later.";
      case 502:
      case 503:
      case 504:
        return "Service temporarily unavailable. Please try again later.";
      default:
        return null;
    }
  }

  /**
   * GET request convenience method
   */
  async get<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: "GET" });
  }

  /**
   * POST request convenience method
   */
  async post<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      ...config,
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * PUT request convenience method
   */
  async put<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * DELETE request convenience method
   */
  async delete<T>(endpoint: string, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: "DELETE" });
  }

  /**
   * PATCH request convenience method
   */
  async patch<T>(endpoint: string, data?: any, config?: RequestConfig): Promise<T> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  /**
   * Health check endpoint
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.get("/health", { skipAuth: true });
  }

  /**
   * Get API version info
   */
  async getVersion(): Promise<{ version: string; build: string }> {
    return this.get("/version", { skipAuth: true });
  }

  /**
   * Test authentication
   */
  async testAuth(): Promise<{ authenticated: boolean; user?: any }> {
    try {
      const result = await this.get("/auth/me");
      return { authenticated: true, user: result };
    } catch (error) {
      return { authenticated: false };
    }
  }

  /**
   * Update base URL (for switching environments)
   */
  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }

  /**
   * Get current base URL
   */
  getBaseUrl(): string {
    return this.baseUrl;
  }

  /**
   * Set request timeout
   */
  setTimeout(timeout: number): void {
    this.defaultTimeout = timeout;
  }

  /**
   * Set max retries
   */
  setMaxRetries(retries: number): void {
    this.maxRetries = retries;
  }

  /**
   * Get client configuration
   */
  getConfig(): {
    baseUrl: string;
    timeout: number;
    maxRetries: number;
  } {
    return {
      baseUrl: this.baseUrl,
      timeout: this.defaultTimeout,
      maxRetries: this.maxRetries,
    };
  }
}
