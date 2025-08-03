// Enhanced Cache Strategies for WitnessOS
// Intelligent caching with adaptive TTL and priority-based eviction

import { LocalStorage } from "@raycast/api";
import { APICache } from "../api/cache";
import { CACHE_CONFIG } from "../config/constants";

export interface CacheStrategy {
  name: string;
  priority: number;
  ttl: number;
  maxSize?: number;
  evictionPolicy: 'lru' | 'lfu' | 'ttl' | 'priority';
}

export interface CacheMetrics {
  hitRate: number;
  missRate: number;
  evictionCount: number;
  memoryUsage: number;
  lastAccessed: number;
  accessFrequency: number;
}

/**
 * Intelligent cache strategy manager
 */
export class CacheStrategyManager {
  private strategies = new Map<string, CacheStrategy>();
  private metrics = new Map<string, CacheMetrics>();
  private cache: APICache;

  constructor(cache: APICache) {
    this.cache = cache;
    this.initializeStrategies();
  }

  /**
   * Initialize default caching strategies
   */
  private initializeStrategies(): void {
    // Critical user data - highest priority, longest TTL
    this.strategies.set('user_profile', {
      name: 'user_profile',
      priority: 10,
      ttl: 24 * 60 * 60 * 1000, // 24 hours
      evictionPolicy: 'priority'
    });

    // Engine results - medium priority, engine-specific TTL
    this.strategies.set('numerology', {
      name: 'numerology',
      priority: 8,
      ttl: CACHE_CONFIG.ENGINE_TTL.numerology,
      evictionPolicy: 'lru'
    });

    this.strategies.set('tarot', {
      name: 'tarot',
      priority: 6,
      ttl: CACHE_CONFIG.ENGINE_TTL.tarot,
      evictionPolicy: 'ttl' // Tarot readings should be fresh
    });

    this.strategies.set('human_design', {
      name: 'human_design',
      priority: 9,
      ttl: CACHE_CONFIG.ENGINE_TTL.human_design,
      evictionPolicy: 'priority'
    });

    this.strategies.set('biorhythm', {
      name: 'biorhythm',
      priority: 7,
      ttl: CACHE_CONFIG.ENGINE_TTL.biorhythm,
      evictionPolicy: 'lru'
    });

    this.strategies.set('iching', {
      name: 'iching',
      priority: 7,
      ttl: CACHE_CONFIG.ENGINE_TTL.iching,
      evictionPolicy: 'lru'
    });

    // Dashboard data - medium priority, shorter TTL
    this.strategies.set('dashboard', {
      name: 'dashboard',
      priority: 5,
      ttl: 30 * 60 * 1000, // 30 minutes
      evictionPolicy: 'lru'
    });

    // Temporary data - low priority, short TTL
    this.strategies.set('temporary', {
      name: 'temporary',
      priority: 1,
      ttl: 5 * 60 * 1000, // 5 minutes
      evictionPolicy: 'ttl'
    });
  }

  /**
   * Get optimal caching strategy for a key
   */
  getStrategy(key: string): CacheStrategy {
    // Extract strategy type from key
    const strategyType = this.extractStrategyType(key);
    return this.strategies.get(strategyType) || this.strategies.get('temporary')!;
  }

  /**
   * Extract strategy type from cache key
   */
  private extractStrategyType(key: string): string {
    if (key.includes('user_profile')) return 'user_profile';
    if (key.includes('numerology')) return 'numerology';
    if (key.includes('tarot')) return 'tarot';
    if (key.includes('human_design')) return 'human_design';
    if (key.includes('biorhythm')) return 'biorhythm';
    if (key.includes('iching')) return 'iching';
    if (key.includes('dashboard')) return 'dashboard';
    return 'temporary';
  }

  /**
   * Update cache metrics
   */
  updateMetrics(key: string, hit: boolean): void {
    const existing = this.metrics.get(key) || {
      hitRate: 0,
      missRate: 0,
      evictionCount: 0,
      memoryUsage: 0,
      lastAccessed: Date.now(),
      accessFrequency: 0
    };

    existing.lastAccessed = Date.now();
    existing.accessFrequency++;

    if (hit) {
      existing.hitRate = (existing.hitRate + 1) / 2; // Moving average
    } else {
      existing.missRate = (existing.missRate + 1) / 2;
    }

    this.metrics.set(key, existing);
  }

  /**
   * Get cache performance metrics
   */
  getMetrics(): Map<string, CacheMetrics> {
    return new Map(this.metrics);
  }

  /**
   * Optimize cache based on usage patterns
   */
  async optimizeCache(): Promise<void> {
    const stats = this.cache.getStats();
    const totalMemory = stats.memorySize;
    const maxMemory = 50 * 1024 * 1024; // 50MB limit

    if (totalMemory > maxMemory) {
      await this.performIntelligentEviction();
    }

    // Adjust TTL based on hit rates
    await this.adjustTTLBasedOnUsage();
  }

  /**
   * Perform intelligent cache eviction
   */
  private async performIntelligentEviction(): Promise<void> {
    const evictionCandidates: Array<{ key: string; score: number }> = [];

    // Calculate eviction scores for each cached item
    for (const [key, metrics] of this.metrics) {
      const strategy = this.getStrategy(key);
      const age = Date.now() - metrics.lastAccessed;
      const hitRate = metrics.hitRate;
      const priority = strategy.priority;

      // Lower score = higher eviction priority
      const score = (hitRate * priority) / (age / 1000); // Normalize by seconds
      evictionCandidates.push({ key, score });
    }

    // Sort by eviction score (lowest first)
    evictionCandidates.sort((a, b) => a.score - b.score);

    // Evict bottom 25% of items
    const evictionCount = Math.ceil(evictionCandidates.length * 0.25);
    for (let i = 0; i < evictionCount; i++) {
      const candidate = evictionCandidates[i];
      await this.cache.invalidate(candidate.key);
      
      // Update metrics
      const metrics = this.metrics.get(candidate.key);
      if (metrics) {
        metrics.evictionCount++;
        this.metrics.set(candidate.key, metrics);
      }
    }
  }

  /**
   * Adjust TTL based on usage patterns
   */
  private async adjustTTLBasedOnUsage(): Promise<void> {
    for (const [key, metrics] of this.metrics) {
      const strategy = this.getStrategy(key);
      
      // Increase TTL for frequently accessed items with high hit rates
      if (metrics.hitRate > 0.8 && metrics.accessFrequency > 10) {
        strategy.ttl = Math.min(strategy.ttl * 1.5, 24 * 60 * 60 * 1000); // Max 24 hours
      }
      
      // Decrease TTL for rarely accessed items
      if (metrics.hitRate < 0.3 && metrics.accessFrequency < 3) {
        strategy.ttl = Math.max(strategy.ttl * 0.7, 5 * 60 * 1000); // Min 5 minutes
      }
    }
  }

  /**
   * Preload critical data based on usage patterns
   */
  async preloadCriticalData(): Promise<void> {
    const criticalStrategies = Array.from(this.strategies.values())
      .filter(s => s.priority >= 8)
      .sort((a, b) => b.priority - a.priority);

    for (const strategy of criticalStrategies) {
      try {
        // Check if data exists and is fresh
        const cacheKey = `preload_${strategy.name}`;
        const cached = await this.cache.get(cacheKey);
        
        if (!cached) {
          // Trigger preload for this strategy type
          await this.triggerPreload(strategy.name);
        }
      } catch (error) {
        console.warn(`Failed to preload ${strategy.name}:`, error);
      }
    }
  }

  /**
   * Trigger preload for specific strategy
   */
  private async triggerPreload(strategyName: string): Promise<void> {
    // This would be implemented based on specific data loading requirements
    // For now, we'll just mark it as preloaded
    const cacheKey = `preload_${strategyName}`;
    await this.cache.set(cacheKey, { preloaded: true, timestamp: Date.now() }, 60); // 1 hour
  }

  /**
   * Clear cache by strategy
   */
  async clearByStrategy(strategyName: string): Promise<void> {
    const pattern = strategyName;
    await this.cache.invalidatePattern(pattern);
    
    // Reset metrics for this strategy
    for (const [key] of this.metrics) {
      if (this.extractStrategyType(key) === strategyName) {
        this.metrics.delete(key);
      }
    }
  }

  /**
   * Get cache health report
   */
  getCacheHealthReport(): {
    overallHitRate: number;
    memoryUsage: number;
    strategiesPerformance: Array<{ name: string; hitRate: number; priority: number }>;
    recommendations: string[];
  } {
    const stats = this.cache.getStats();
    const recommendations: string[] = [];
    
    // Calculate overall hit rate
    let totalHits = 0;
    let totalAccesses = 0;
    const strategiesPerformance: Array<{ name: string; hitRate: number; priority: number }> = [];
    
    for (const [key, metrics] of this.metrics) {
      const strategy = this.getStrategy(key);
      totalHits += metrics.hitRate * metrics.accessFrequency;
      totalAccesses += metrics.accessFrequency;
      
      strategiesPerformance.push({
        name: strategy.name,
        hitRate: metrics.hitRate,
        priority: strategy.priority
      });
    }
    
    const overallHitRate = totalAccesses > 0 ? totalHits / totalAccesses : 0;
    
    // Generate recommendations
    if (overallHitRate < 0.6) {
      recommendations.push("Consider increasing TTL for frequently accessed data");
    }
    
    if (stats.memorySize > 40 * 1024 * 1024) { // 40MB
      recommendations.push("Memory usage is high, consider more aggressive eviction");
    }
    
    if (strategiesPerformance.some(s => s.hitRate < 0.3)) {
      recommendations.push("Some cache strategies have low hit rates, review caching patterns");
    }
    
    return {
      overallHitRate,
      memoryUsage: stats.memorySize,
      strategiesPerformance,
      recommendations
    };
  }
}

/**
 * Global cache strategy manager instance
 */
let globalCacheStrategyManager: CacheStrategyManager | null = null;

export function getCacheStrategyManager(cache: APICache): CacheStrategyManager {
  if (!globalCacheStrategyManager) {
    globalCacheStrategyManager = new CacheStrategyManager(cache);
  }
  return globalCacheStrategyManager;
}