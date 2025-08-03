// WitnessOS Raycast Extension - Performance Optimization Utilities
// Memory management, background refresh, and spiritual energy optimization

import { LocalStorage } from "@raycast/api";
import { APICache } from "../api/cache";
import { WitnessOSAPI } from "../api/witnessos-api";
import { CACHE_CONFIG } from "../config/constants";

/**
 * Performance monitor for consciousness operations
 */
export class SpiritualPerformanceMonitor {
  private static instance: SpiritualPerformanceMonitor;
  private metrics: Map<string, PerformanceMetric> = new Map();
  private backgroundTasks: Set<NodeJS.Timeout> = new Set();

  static getInstance(): SpiritualPerformanceMonitor {
    if (!SpiritualPerformanceMonitor.instance) {
      SpiritualPerformanceMonitor.instance = new SpiritualPerformanceMonitor();
    }
    return SpiritualPerformanceMonitor.instance;
  }

  /**
   * Start performance measurement for spiritual operation
   */
  startMeasurement(operationId: string, operationType: string): void {
    this.metrics.set(operationId, {
      id: operationId,
      type: operationType,
      startTime: performance.now(),
      memoryStart: this.getMemoryUsage(),
    });
  }

  /**
   * End performance measurement and record results
   */
  endMeasurement(operationId: string, success: boolean = true): PerformanceResult | null {
    const metric = this.metrics.get(operationId);
    if (!metric) return null;

    const endTime = performance.now();
    const memoryEnd = this.getMemoryUsage();

    const result: PerformanceResult = {
      operationId,
      operationType: metric.type,
      duration: endTime - metric.startTime,
      memoryDelta: memoryEnd - metric.memoryStart,
      success,
      timestamp: new Date().toISOString(),
    };

    this.metrics.delete(operationId);
    this.recordMetric(result).catch(error => console.warn("Failed to record metric:", error));
    
    return result;
  }

  /**
   * Get current memory usage (approximation)
   */
  private getMemoryUsage(): number {
    // In browser environment, we can't get exact memory usage
    // This is a rough approximation based on object count
    return Object.keys(window).length + Object.keys(globalThis).length;
  }

  /**
   * Record performance metric for analysis
   */
  private async recordMetric(result: PerformanceResult): Promise<void> {
    // Store recent metrics for analysis
    const recentMetrics = await this.getRecentMetrics();
    recentMetrics.push(result);
    
    // Keep only last 100 metrics
    if (recentMetrics.length > 100) {
      recentMetrics.shift();
    }

    LocalStorage.setItem("performance_metrics", JSON.stringify(recentMetrics))
      .catch(error => console.warn("Failed to store performance metrics:", error));
  }

  /**
   * Get recent performance metrics
   */
  async getRecentMetrics(): Promise<PerformanceResult[]> {
    try {
      const stored = await LocalStorage.getItem("performance_metrics");
      return stored ? JSON.parse(stored as string) : [];
    } catch {
      return [];
    }
  }

  /**
   * Get performance statistics
   */
  async getPerformanceStats(): Promise<PerformanceStats> {
    const metrics = await this.getRecentMetrics();
    
    if (metrics.length === 0) {
      return {
        totalOperations: 0,
        averageDuration: 0,
        successRate: 0,
        memoryEfficiency: 0,
        slowestOperation: null,
        fastestOperation: null,
      };
    }

    const durations = metrics.map(m => m.duration);
    const successCount = metrics.filter(m => m.success).length;
    const memoryDeltas = metrics.map(m => m.memoryDelta);

    return {
      totalOperations: metrics.length,
      averageDuration: durations.reduce((a, b) => a + b, 0) / durations.length,
      successRate: (successCount / metrics.length) * 100,
      memoryEfficiency: memoryDeltas.reduce((a, b) => a + b, 0) / memoryDeltas.length,
      slowestOperation: metrics.reduce((prev, curr) => 
        prev.duration > curr.duration ? prev : curr
      ),
      fastestOperation: metrics.reduce((prev, curr) => 
        prev.duration < curr.duration ? prev : curr
      ),
    };
  }

  /**
   * Start background refresh for consciousness data
   */
  startBackgroundRefresh(api: WitnessOSAPI, intervalMinutes: number = 30): void {
    const intervalMs = intervalMinutes * 60 * 1000;
    
    const refreshTask = setInterval(async () => {
      try {
        console.log("🔄 Background refresh: Updating consciousness data...");
        
        // Refresh daily guidance
        await api.getDailyGuidance("background refresh", false);
        
        // Refresh biorhythm data
        await api.calculateBiorhythm(undefined, false);
        
        console.log("✅ Background refresh completed successfully");
      } catch (error) {
        console.warn("⚠️ Background refresh failed:", error);
      }
    }, intervalMs);

    this.backgroundTasks.add(refreshTask);
  }

  /**
   * Stop all background tasks
   */
  stopBackgroundTasks(): void {
    this.backgroundTasks.forEach(task => clearInterval(task));
    this.backgroundTasks.clear();
  }

  /**
   * Optimize memory usage by clearing old data
   */
  async optimizeMemory(): Promise<void> {
    // Clear old performance metrics
    const metrics = await this.getRecentMetrics();
    const recentMetrics = metrics.slice(-50); // Keep only last 50
    
    LocalStorage.setItem("performance_metrics", JSON.stringify(recentMetrics))
      .catch(error => console.warn("Failed to optimize memory:", error));

    // Clear in-memory metrics
    this.metrics.clear();

    console.log("🧹 Memory optimization completed");
  }
}

/**
 * Debounce function for spiritual operations
 */
export function debounceSpiritual<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout;
  
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
}

/**
 * Throttle function for consciousness operations
 */
export function throttleConsciousness<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean;
  
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
}

/**
 * Memoization for expensive consciousness calculations
 */
export function memoizeSpiritual<T extends (...args: any[]) => any>(
  func: T,
  keyGenerator?: (...args: Parameters<T>) => string
): T {
  const cache = new Map<string, ReturnType<T>>();
  
  return ((...args: Parameters<T>) => {
    const key = keyGenerator ? keyGenerator(...args) : JSON.stringify(args);
    
    if (cache.has(key)) {
      return cache.get(key);
    }
    
    const result = func(...args);
    cache.set(key, result);
    
    // Limit cache size
    if (cache.size > 100) {
      const firstKey = cache.keys().next().value;
      if (firstKey !== undefined) {
        cache.delete(firstKey);
      }
    }
    
    return result;
  }) as T;
}

/**
 * Batch processor for consciousness operations
 */
export class SpiritualBatchProcessor {
  private queue: BatchOperation[] = [];
  private processing = false;
  private batchSize: number;
  private batchDelay: number;

  constructor(batchSize: number = 5, batchDelay: number = 1000) {
    this.batchSize = batchSize;
    this.batchDelay = batchDelay;
  }

  /**
   * Add operation to batch queue
   */
  add<T>(operation: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push({
        operation,
        resolve,
        reject,
        timestamp: Date.now(),
      });

      this.processBatch();
    });
  }

  /**
   * Process batch of operations
   */
  private async processBatch(): Promise<void> {
    if (this.processing || this.queue.length === 0) {
      return;
    }

    this.processing = true;

    try {
      const batch = this.queue.splice(0, this.batchSize);
      
      // Process batch operations in parallel
      const results = await Promise.allSettled(
        batch.map(item => item.operation())
      );

      // Resolve/reject individual promises
      results.forEach((result, index) => {
        const item = batch[index];
        if (result.status === 'fulfilled') {
          item.resolve(result.value);
        } else {
          item.reject(result.reason);
        }
      });

      // Wait before processing next batch
      if (this.queue.length > 0) {
        setTimeout(() => {
          this.processing = false;
          this.processBatch();
        }, this.batchDelay);
      } else {
        this.processing = false;
      }
    } catch (error) {
      this.processing = false;
      console.error("Batch processing error:", error);
    }
  }

  /**
   * Get queue status
   */
  getStatus(): { queueLength: number; processing: boolean } {
    return {
      queueLength: this.queue.length,
      processing: this.processing,
    };
  }
}

/**
 * Lazy loading utility for consciousness components
 */
export function lazyLoadSpiritual<T>(
  loader: () => Promise<T>,
  fallback?: T
): () => Promise<T> {
  let cached: T | null = null;
  let loading: Promise<T> | null = null;

  return async () => {
    if (cached) {
      return cached;
    }

    if (loading) {
      return loading;
    }

    loading = loader().then(result => {
      cached = result;
      loading = null;
      return result;
    }).catch(error => {
      loading = null;
      if (fallback) {
        cached = fallback;
        return fallback;
      }
      throw error;
    });

    return loading;
  };
}

// Type definitions
interface PerformanceMetric {
  id: string;
  type: string;
  startTime: number;
  memoryStart: number;
}

interface PerformanceResult {
  operationId: string;
  operationType: string;
  duration: number;
  memoryDelta: number;
  success: boolean;
  timestamp: string;
}

interface PerformanceStats {
  totalOperations: number;
  averageDuration: number;
  successRate: number;
  memoryEfficiency: number;
  slowestOperation: PerformanceResult | null;
  fastestOperation: PerformanceResult | null;
}

interface BatchOperation {
  operation: () => Promise<any>;
  resolve: (value: any) => void;
  reject: (reason: any) => void;
  timestamp: number;
}

// Export singleton instance
export const performanceMonitor = SpiritualPerformanceMonitor.getInstance();

// Export batch processor instance
export const batchProcessor = new SpiritualBatchProcessor();
