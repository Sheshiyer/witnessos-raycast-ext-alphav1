// WitnessOS Raycast Extension - Unified API Client
// Consolidates all API functionality with enhanced caching, error handling, and request deduplication

import { showToast, Toast } from "@raycast/api";
import { configManager } from "./config-manager";
import { APICache } from "./cache";

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  timeout?: number;
  retries?: number;
  cacheTTL?: number;
  skipCache?: boolean;
}

interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode?: number;
  timestamp: number;
}

interface RetryConfig {
  maxRetries: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier?: number;
}

/**
 * Unified API Client with comprehensive error handling, caching, and request deduplication
 */
export class UnifiedAPIClient {
  private cache: APICache;
  private baseURL: string;
  private apiToken: string;
  private retryConfig: RetryConfig;
  private requestInterceptors: Array<(config: RequestOptions) => RequestOptions> = [];
  private responseInterceptors: Array<(response: APIResponse) => APIResponse> = [];

  constructor() {
    this.cache = new APICache();
    const config = configManager.getConfig();
    this.baseURL = config.endpoints.mainAPI;
    this.apiToken = config.auth.apiToken;
    this.retryConfig = config.retry;
    
    // Add default interceptors
    this.addDefaultInterceptors();
  }

  /**
   * Add request interceptor
   */
  addRequestInterceptor(interceptor: (config: RequestOptions) => RequestOptions): void {
    this.requestInterceptors.push(interceptor);
  }

  /**
   * Add response interceptor
   */
  addResponseInterceptor(interceptor: (response: APIResponse) => APIResponse): void {
    this.responseInterceptors.push(interceptor);
  }

  /**
   * Make HTTP request with comprehensive error handling and caching
   */
  async request<T = any>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<APIResponse<T>> {
    const startTime = Date.now();
    
    try {
      // Apply request interceptors
      let processedOptions = { ...options };
      for (const interceptor of this.requestInterceptors) {
        processedOptions = interceptor(processedOptions);
      }

      // Generate cache key
      const cacheKey = this.generateCacheKey(endpoint, processedOptions);
      
      // Check cache first (unless skipCache is true)
      if (!processedOptions.skipCache && processedOptions.method !== 'POST') {
        const cached = await this.cache.get<APIResponse<T>>(cacheKey);
        if (cached) {
          return this.applyResponseInterceptors(cached);
        }
      }

      // Use request deduplication for GET requests
      if (processedOptions.method !== 'POST' && !processedOptions.skipCache) {
        return await this.cache.getOrFetch(
          cacheKey,
          () => this.executeRequest<T>(endpoint, processedOptions),
          processedOptions.cacheTTL
        );
      }

      // Execute request directly for POST or skipCache
      const response = await this.executeRequest<T>(endpoint, processedOptions);
      
      // Cache successful responses
      if (response.success && processedOptions.cacheTTL && !processedOptions.skipCache) {
        await this.cache.set(cacheKey, response, processedOptions.cacheTTL);
      }

      return this.applyResponseInterceptors(response);
    } catch (error) {
      const errorResponse: APIResponse<T> = {
        success: false,
        error: this.getErrorMessage(error),
        timestamp: Date.now()
      };
      
      return this.applyResponseInterceptors(errorResponse);
    }
  }

  /**
   * Execute HTTP request with retry logic
   */
  private async executeRequest<T>(
    endpoint: string,
    options: RequestOptions
  ): Promise<APIResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    const method = options.method || 'GET';
    const timeout = options.timeout || configManager.getConfig().timeout;
    const maxRetries = options.retries ?? this.retryConfig.maxRetries;

    let lastError: Error | null = null;
    
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiToken}`,
          'X-Client-Version': '1.0.0',
          'X-Request-ID': this.generateRequestId(),
          ...options.headers
        };

        const fetchOptions: RequestInit = {
          method,
          headers,
          signal: controller.signal
        };

        if (options.body && method !== 'GET') {
          fetchOptions.body = JSON.stringify(options.body);
        }

        const response = await fetch(url, fetchOptions);
        clearTimeout(timeoutId);

        const responseData = await response.json();
        
        if (response.ok) {
          return {
            success: true,
            data: responseData,
            statusCode: response.status,
            timestamp: Date.now()
          };
        } else {
          throw new Error(`HTTP ${response.status}: ${responseData.message || 'Request failed'}`);
        }
      } catch (error) {
        lastError = error as Error;
        
        // Don't retry on certain errors
        if (this.isNonRetryableError(error)) {
          break;
        }
        
        // Wait before retry (exponential backoff)
        if (attempt < maxRetries) {
          const delay = this.calculateRetryDelay(attempt);
          await this.delay(delay);
        }
      }
    }

    throw lastError || new Error('Request failed after all retries');
  }

  /**
   * Convenience methods for different HTTP verbs
   */
  async get<T>(endpoint: string, options: Omit<RequestOptions, 'method'> = {}): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'POST', body: data });
  }

  async put<T>(endpoint: string, data?: any, options: Omit<RequestOptions, 'method' | 'body'> = {}): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'PUT', body: data });
  }

  async delete<T>(endpoint: string, options: Omit<RequestOptions, 'method'> = {}): Promise<APIResponse<T>> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }

  /**
   * Health check endpoint
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.get('/health', { timeout: 5000, retries: 1 });
      return response.success;
    } catch {
      return false;
    }
  }

  /**
   * Get cache statistics
   */
  getCacheStatistics() {
    return this.cache.getStatistics();
  }

  /**
   * Clear cache by pattern
   */
  async clearCache(pattern?: string): Promise<void> {
    if (pattern) {
      await this.cache.invalidatePattern(pattern);
    } else {
      await this.cache.invalidatePattern('.*'); // Clear all
    }
  }

  /**
   * Warm cache with predefined data
   */
  async warmCache(entries: Array<{ key: string; data: any; ttlMinutes?: number }>): Promise<void> {
    await this.cache.warmCache(entries);
  }

  // Private helper methods

  private addDefaultInterceptors(): void {
    // Request interceptor for logging
    this.addRequestInterceptor((config) => {
      console.log(`API Request: ${config.method || 'GET'} ${config.body ? 'with body' : ''}`);
      return config;
    });

    // Response interceptor for error handling
    this.addResponseInterceptor((response) => {
      if (!response.success && response.error) {
        this.showSpiritualErrorToast(response.error);
      }
      return response;
    });
  }

  private generateCacheKey(endpoint: string, options: RequestOptions): string {
    const method = options.method || 'GET';
    const bodyHash = options.body ? JSON.stringify(options.body) : '';
    return `${method}:${endpoint}:${bodyHash}`;
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private applyResponseInterceptors<T>(response: APIResponse<T>): APIResponse<T> {
    let processedResponse = response;
    for (const interceptor of this.responseInterceptors) {
      processedResponse = interceptor(processedResponse) as APIResponse<T>;
    }
    return processedResponse;
  }

  private isNonRetryableError(error: any): boolean {
    if (error.name === 'AbortError') return true;
    if (error.message?.includes('401') || error.message?.includes('403')) return true;
    if (error.message?.includes('400')) return true;
    return false;
  }

  private calculateRetryDelay(attempt: number): number {
    const backoffMultiplier = this.retryConfig.backoffMultiplier || 2;
    const delay = this.retryConfig.baseDelay * Math.pow(backoffMultiplier, attempt);
    return Math.min(delay, this.retryConfig.maxDelay);
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  private getErrorMessage(error: any): string {
    if (error.message) return error.message;
    if (typeof error === 'string') return error;
    return 'An unexpected error occurred';
  }

  private async showSpiritualErrorToast(error: string): Promise<void> {
    const spiritualMessages = [
      "🌟 The universe is redirecting your energy...",
      "🔮 A cosmic hiccup in the spiritual network...",
      "✨ The divine servers are realigning...",
      "🌙 Mercury retrograde affecting our connection...",
      "🧘‍♀️ Breathe deeply, the cosmos is recalibrating..."
    ];
    
    const randomMessage = spiritualMessages[Math.floor(Math.random() * spiritualMessages.length)];
    
    await showToast({
      style: Toast.Style.Failure,
      title: randomMessage,
      message: error
    });
  }
}

// Export singleton instance
export const unifiedClient = new UnifiedAPIClient();