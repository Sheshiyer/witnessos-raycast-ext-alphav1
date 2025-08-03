// WitnessOS Raycast Extension - Cache Management and Rebuild Utilities
// Complete cache clearing and extension rebuild functionality

import { LocalStorage } from "@raycast/api";
import { APICache } from "../api/cache";
import { WitnessOSAPI } from "../api/witnessos-api";
import { clearAllData } from "../../reading-storage";
import { clearStoredProfile } from "./profile-test";

export interface CacheManagementResult {
  success: boolean;
  clearedCaches: string[];
  errors: string[];
  timestamp: string;
  totalItemsCleared: number;
}

/**
 * Comprehensive cache clearing function
 * Clears all types of caches used by the extension
 */
export async function clearAllCaches(): Promise<CacheManagementResult> {
  const result: CacheManagementResult = {
    success: true,
    clearedCaches: [],
    errors: [],
    timestamp: new Date().toISOString(),
    totalItemsCleared: 0,
  };

  try {
    // 1. Clear API Cache (both memory and persistent)
    const api = new WitnessOSAPI();
    await api.clearCache();
    result.clearedCaches.push("API Cache (memory + persistent)");
    result.totalItemsCleared += 1;
  } catch (error) {
    result.errors.push(`API Cache: ${error instanceof Error ? error.message : 'Unknown error'}`);
    result.success = false;
  }

  try {
    // 2. Clear LocalStorage items
    const storageKeys = [
      "witnessos_user_profile",
      "server_details",
      "performance_metrics",
      "readings_list",
      "user_actions",
      "synced_readings",
      "pending_sync_readings",
      "session_id",
      "api_token",
      "last_health_check",
      "consciousness_engines_cache",
      "dashboard_state",
      "breathing_exercise_progress",
    ];

    let clearedCount = 0;
    for (const key of storageKeys) {
      try {
        await LocalStorage.removeItem(key);
        clearedCount++;
      } catch (error) {
        // Key might not exist, continue
      }
    }
    
    result.clearedCaches.push(`LocalStorage (${clearedCount} items)`);
    result.totalItemsCleared += clearedCount;
  } catch (error) {
    result.errors.push(`LocalStorage: ${error instanceof Error ? error.message : 'Unknown error'}`);
    result.success = false;
  }

  try {
    // 3. Clear reading storage data
    await clearAllData();
    result.clearedCaches.push("Reading Storage Data");
    result.totalItemsCleared += 1;
  } catch (error) {
    result.errors.push(`Reading Storage: ${error instanceof Error ? error.message : 'Unknown error'}`);
    result.success = false;
  }

  try {
    // 4. Clear stored user profile
    await clearStoredProfile();
    result.clearedCaches.push("User Profile Cache");
    result.totalItemsCleared += 1;
  } catch (error) {
    result.errors.push(`User Profile: ${error instanceof Error ? error.message : 'Unknown error'}`);
    result.success = false;
  }

  try {
    // 5. Clear all remaining LocalStorage items (catch-all)
    await LocalStorage.clear();
    result.clearedCaches.push("All Remaining LocalStorage");
    result.totalItemsCleared += 1;
  } catch (error) {
    result.errors.push(`LocalStorage Clear All: ${error instanceof Error ? error.message : 'Unknown error'}`);
    result.success = false;
  }

  return result;
}

/**
 * Rebuild extension by clearing caches and reinitializing
 */
export async function rebuildExtension(): Promise<CacheManagementResult> {
  const clearResult = await clearAllCaches();
  
  if (clearResult.success) {
    try {
      // Reinitialize API client with fresh cache
      const api = new WitnessOSAPI();
      
      // Preload essential data if user profile exists
      const userProfile = await LocalStorage.getItem("witnessos_user_profile");
      if (userProfile) {
        // Trigger background loading of consciousness engines
        await api.loadConsciousnessEngines();
        clearResult.clearedCaches.push("Extension Reinitialized");
      }
    } catch (error) {
      clearResult.errors.push(`Rebuild: ${error instanceof Error ? error.message : 'Unknown error'}`);
      clearResult.success = false;
    }
  }

  return clearResult;
}

/**
 * Get cache statistics before clearing
 */
export async function getCacheStatistics(): Promise<{
  apiCacheStats: any;
  localStorageItems: string[];
  totalEstimatedSize: number;
}> {
  try {
    const api = new WitnessOSAPI();
    const apiCacheStats = api.getCacheStats();
    
    // Get LocalStorage items (we can't get all keys directly, so we check known ones)
    const knownKeys = [
      "witnessos_user_profile",
      "server_details",
      "performance_metrics",
      "readings_list",
      "user_actions",
      "api_token",
    ];
    
    const existingItems: string[] = [];
    for (const key of knownKeys) {
      try {
        const item = await LocalStorage.getItem(key);
        if (item !== undefined) {
          existingItems.push(key);
        }
      } catch (error) {
        // Key doesn't exist
      }
    }
    
    return {
      apiCacheStats,
      localStorageItems: existingItems,
      totalEstimatedSize: existingItems.length + (apiCacheStats.memoryEntries || 0),
    };
  } catch (error) {
    return {
      apiCacheStats: null,
      localStorageItems: [],
      totalEstimatedSize: 0,
    };
  }
}

/**
 * Selective cache clearing for specific patterns
 */
export async function clearCacheByPattern(pattern: string): Promise<CacheManagementResult> {
  const result: CacheManagementResult = {
    success: true,
    clearedCaches: [],
    errors: [],
    timestamp: new Date().toISOString(),
    totalItemsCleared: 0,
  };

  try {
    // Clear API cache by pattern
    const api = new WitnessOSAPI();
    await api.clearCache(pattern);
    result.clearedCaches.push(`API Cache (pattern: ${pattern})`);
    result.totalItemsCleared += 1;
  } catch (error) {
    result.errors.push(`Pattern Clear: ${error instanceof Error ? error.message : 'Unknown error'}`);
    result.success = false;
  }

  return result;
}