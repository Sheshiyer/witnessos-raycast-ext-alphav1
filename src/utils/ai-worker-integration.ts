// WitnessOS Raycast Extension - AI Worker Integration
// Enhanced AI streaming with worker support and fallback mechanisms

import { showToast, Toast } from "@raycast/api";

// AI Worker Configuration
export interface AIWorkerConfig {
  endpoint: string;
  timeout: number;
  retries: number;
  fallbackToNative: boolean;
}

// AI Worker Response
export interface AIWorkerResponse {
  content: string;
  model: string;
  timestamp: string;
  tokens_used?: number;
  success: boolean;
  error?: string;
  source: 'worker' | 'native' | 'fallback';
  response_time_ms: number;
}

// AI Worker Request
export interface AIWorkerRequest {
  prompt: string;
  model: string;
  creativity: number;
  context?: Record<string, any>;
  stream?: boolean;
  focus_area?: string;
}

// Default worker configurations
const DEFAULT_WORKER_CONFIG: AIWorkerConfig = {
  endpoint: "https://witnessos-ai-worker.sheshnarayan-iyer.workers.dev",
  timeout: 30000, // 30 seconds
  retries: 2,
  fallbackToNative: false
};

// Specialized AI worker endpoints for different consciousness areas
export const AI_WORKER_ENDPOINTS = {
  "spiritual-guidance": `${DEFAULT_WORKER_CONFIG.endpoint}/spiritual-guidance`,
  "consciousness-exploration": `${DEFAULT_WORKER_CONFIG.endpoint}/consciousness-exploration`,
  "life-purpose": `${DEFAULT_WORKER_CONFIG.endpoint}/life-purpose`,
  "meditation-guidance": `${DEFAULT_WORKER_CONFIG.endpoint}/meditation-guidance`,
  "energy-healing": `${DEFAULT_WORKER_CONFIG.endpoint}/energy-healing`,
  "numerology-synthesis": `${DEFAULT_WORKER_CONFIG.endpoint}/numerology-synthesis`,
  "tarot-interpretation": `${DEFAULT_WORKER_CONFIG.endpoint}/tarot-interpretation`,
  "biorhythm-analysis": `${DEFAULT_WORKER_CONFIG.endpoint}/biorhythm-analysis`,
  "iching-wisdom": `${DEFAULT_WORKER_CONFIG.endpoint}/iching-wisdom`,
  "human-design-insights": `${DEFAULT_WORKER_CONFIG.endpoint}/human-design-insights`
};

// Real AI workers only - no fallback responses

/**
 * Enhanced AI Worker Client with streaming support and fallback mechanisms
 */
export class AIWorkerClient {
  private config: AIWorkerConfig;
  private healthStatus: Map<string, boolean> = new Map();
  private lastHealthCheck: number = 0;
  private readonly HEALTH_CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes

  constructor(config: Partial<AIWorkerConfig> = {}) {
    this.config = { ...DEFAULT_WORKER_CONFIG, ...config };
  }

  /**
   * Check worker health status
   */
  private async checkWorkerHealth(endpoint: string): Promise<boolean> {
    try {
      const response = await fetch(`${endpoint}/health`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000) // 5 second timeout for health checks
      });
      
      const isHealthy = response.ok;
      this.healthStatus.set(endpoint, isHealthy);
      return isHealthy;
    } catch (error) {
      console.warn(`Worker health check failed for ${endpoint}:`, error);
      this.healthStatus.set(endpoint, false);
      return false;
    }
  }

  /**
   * Get worker health status with caching
   */
  private async getWorkerHealth(endpoint: string): Promise<boolean> {
    const now = Date.now();
    
    // Check if we need to refresh health status
    if (now - this.lastHealthCheck > this.HEALTH_CHECK_INTERVAL) {
      await this.checkWorkerHealth(endpoint);
      this.lastHealthCheck = now;
    }
    
    return this.healthStatus.get(endpoint) ?? false;
  }

  /**
   * Call AI worker with retry logic and fallback
   */
  async callWorker(
    request: AIWorkerRequest,
    focusArea?: string
  ): Promise<AIWorkerResponse> {
    const startTime = Date.now();
    
    // Determine endpoint
    const endpoint = focusArea && AI_WORKER_ENDPOINTS[focusArea as keyof typeof AI_WORKER_ENDPOINTS]
      ? AI_WORKER_ENDPOINTS[focusArea as keyof typeof AI_WORKER_ENDPOINTS]
      : this.config.endpoint;

    // Attempt worker call with retries
    for (let attempt = 1; attempt <= this.config.retries; attempt++) {
      try {
        const response = await this.makeWorkerRequest(endpoint, request);
        
        if (response.ok) {
          const data = await response.json();
          
          return {
            content: data.content || data.response || 'No response received',
            model: request.model,
            timestamp: new Date().toISOString(),
            tokens_used: data.tokens_used,
            success: true,
            source: 'worker',
            response_time_ms: Date.now() - startTime
          };
        } else {
          throw new Error(`Worker request failed: ${response.status} ${response.statusText}`);
        }
      } catch (error) {
        console.warn(`Worker attempt ${attempt} failed:`, error);
        
        if (attempt === this.config.retries) {
          // All retries exhausted - throw error instead of fallback
          throw error;
        }
        
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
      }
    }

    // This should never be reached, but TypeScript requires it
    throw new Error('Unexpected error in worker call');
  }

  /**
   * Make the actual worker request
   */
  private async makeWorkerRequest(endpoint: string, request: AIWorkerRequest): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'WitnessOS-Raycast-Extension/2.0.0'
        },
        body: JSON.stringify({
          prompt: request.prompt,
          model: request.model,
          creativity_level: request.creativity,
          context: request.context || {},
          stream: request.stream || false,
          focus_area: request.focus_area
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  /**
   * Get fallback response when workers are unavailable
   */
  // Removed fallback response method - real API only

  /**
   * Get worker statistics
   */
  getWorkerStats(): Record<string, any> {
    return {
      config: this.config,
      healthStatus: Object.fromEntries(this.healthStatus),
      lastHealthCheck: new Date(this.lastHealthCheck).toISOString(),
      availableEndpoints: Object.keys(AI_WORKER_ENDPOINTS)
    };
  }

  /**
   * Force refresh worker health status
   */
  async refreshWorkerHealth(): Promise<void> {
    const endpoints = Object.values(AI_WORKER_ENDPOINTS);
    const healthChecks = endpoints.map(endpoint => this.checkWorkerHealth(endpoint));
    
    await Promise.allSettled(healthChecks);
    this.lastHealthCheck = Date.now();
    
    showToast({
      style: Toast.Style.Success,
      title: "🔄 Worker Health Refreshed",
      message: `Checked ${endpoints.length} AI worker endpoints`
    });
  }
}

// Export singleton instance
export const aiWorkerClient = new AIWorkerClient();

/**
 * Utility function to call AI worker with automatic fallback to native useAI
 */
export async function callAIWorkerWithFallback(
  prompt: string,
  options: {
    model?: string;
    creativity?: number;
    focusArea?: string;
    context?: Record<string, any>;
  } = {}
): Promise<AIWorkerResponse> {
  const request: AIWorkerRequest = {
    prompt,
    model: options.model || "anthropic/claude-3-sonnet",
    creativity: options.creativity || 1.5,
    context: options.context,
    focus_area: options.focusArea
  };

  return aiWorkerClient.callWorker(request, options.focusArea);
}