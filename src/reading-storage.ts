// WitnessOS Raycast Extension - Reading Storage and Analytics
// Comprehensive reading persistence, analytics, and user activity tracking

import { LocalStorage } from "@raycast/api";
import { EngineResult, UserProfile } from "./types";

export interface ReadingRecord {
  id: string;
  timestamp: string;
  engineId: string;
  engineName: string;
  input: any;
  result: EngineResult;
  userProfile: UserProfile;
  executionTime: number;
  metadata: {
    version: string;
    source: string;
    cached: boolean;
  };
}

export interface UsageStatistics {
  totalReadings: number;
  enginesUsed: string[];
  averageExecutionTime: number;
  peakUsageHours: number[];
  lastActivity: string;
  favoriteEngine: string;
  weeklyActivity: number[];
}

export interface ActivityLog {
  timestamp: string;
  action: string;
  details: any;
  executionTime?: number;
}

// Storage keys
const STORAGE_KEYS = {
  READINGS: "witnessos_readings",
  ANALYTICS: "witnessos_analytics",
  ACTIVITY_LOG: "witnessos_activity_log",
  SYNC_STATUS: "witnessos_sync_status",
  PENDING_SYNC: "witnessos_pending_sync"
};

/**
 * Store a reading with automatic analytics tracking
 */
export async function storeReading(reading: ReadingRecord): Promise<void> {
  try {
    // Get existing readings
    const existingReadings = await getReadingHistory();
    
    // Add new reading
    const updatedReadings = [reading, ...existingReadings].slice(0, 1000); // Keep last 1000
    
    // Store readings
    await LocalStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(updatedReadings));
    
    // Log activity
    await logAction("reading_stored", {
      engineId: reading.engineId,
      executionTime: reading.executionTime
    });
    
    console.log(`Stored reading for engine: ${reading.engineId}`);
  } catch (error) {
    console.error("Failed to store reading:", error);
  }
}

/**
 * Get reading history with optional filtering
 */
export async function getReadingHistory(limit?: number): Promise<ReadingRecord[]> {
  try {
    const stored = await LocalStorage.getItem<string>(STORAGE_KEYS.READINGS);
    if (!stored) {
      // Seed with initial readings if empty
      await seedInitialReadings();
      return getReadingHistory(limit);
    }
    
    const readings: ReadingRecord[] = JSON.parse(stored);
    return limit ? readings.slice(0, limit) : readings;
  } catch (error) {
    console.error("Failed to get reading history:", error);
    return [];
  }
}

/**
 * Get usage statistics from stored readings
 */
export async function getReadingStatistics(): Promise<UsageStatistics | null> {
  try {
    const readings = await getReadingHistory();
    
    if (readings.length === 0) {
      return null;
    }
    
    const enginesUsed = [...new Set(readings.map(r => r.engineId))];
    const totalExecutionTime = readings.reduce((sum, r) => sum + r.executionTime, 0);
    const averageExecutionTime = totalExecutionTime / readings.length;
    
    // Calculate peak usage hours
    const hourCounts = new Array(24).fill(0);
    readings.forEach(reading => {
      const hour = new Date(reading.timestamp).getHours();
      hourCounts[hour]++;
    });
    const maxCount = Math.max(...hourCounts);
    const peakUsageHours = hourCounts
      .map((count, hour) => ({ hour, count }))
      .filter(({ count }) => count === maxCount)
      .map(({ hour }) => hour);
    
    // Find favorite engine
    const engineCounts = readings.reduce((acc, reading) => {
      acc[reading.engineId] = (acc[reading.engineId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const favoriteEngine = Object.entries(engineCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || "";
    
    // Calculate weekly activity (last 7 days)
    const now = new Date();
    const weeklyActivity = new Array(7).fill(0);
    readings.forEach(reading => {
      const readingDate = new Date(reading.timestamp);
      const daysDiff = Math.floor((now.getTime() - readingDate.getTime()) / (1000 * 60 * 60 * 24));
      if (daysDiff < 7) {
        weeklyActivity[6 - daysDiff]++;
      }
    });
    
    return {
      totalReadings: readings.length,
      enginesUsed,
      averageExecutionTime,
      peakUsageHours,
      lastActivity: readings[0]?.timestamp || "",
      favoriteEngine,
      weeklyActivity
    };
  } catch (error) {
    console.error("Failed to get reading statistics:", error);
    return null;
  }
}

/**
 * Calculate with storage wrapper for engine calculations
 */
export async function calculateWithStorage(
  engineId: string,
  engineName: string,
  input: any,
  userProfile: UserProfile,
  calculationFn: () => Promise<EngineResult>
): Promise<EngineResult> {
  const startTime = Date.now();
  
  try {
    const result = await calculationFn();
    const executionTime = Date.now() - startTime;
    
    // Store the reading
    const reading: ReadingRecord = {
      id: `${engineId}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      engineId,
      engineName,
      input,
      result,
      userProfile,
      executionTime,
      metadata: {
        version: "1.0.0",
        source: "raycast_extension",
        cached: false
      }
    };
    
    await storeReading(reading);
    return result;
  } catch (error) {
    console.error(`Failed to calculate with storage for ${engineId}:`, error);
    throw error;
  }
}

/**
 * Log user activity for analytics
 */
export async function logAction(action: string, details: any, executionTime?: number): Promise<void> {
  try {
    const log: ActivityLog = {
      timestamp: new Date().toISOString(),
      action,
      details,
      executionTime
    };
    
    const existing = await LocalStorage.getItem<string>(STORAGE_KEYS.ACTIVITY_LOG);
    const logs: ActivityLog[] = existing ? JSON.parse(existing) : [];
    
    logs.unshift(log);
    const trimmedLogs = logs.slice(0, 1000); // Keep last 1000 actions
    
    await LocalStorage.setItem(STORAGE_KEYS.ACTIVITY_LOG, JSON.stringify(trimmedLogs));
  } catch (error) {
    console.error("Failed to log action:", error);
  }
}

/**
 * Get user activity statistics
 */
export async function getUserActivityStats(): Promise<any> {
  try {
    const stored = await LocalStorage.getItem<string>(STORAGE_KEYS.ACTIVITY_LOG);
    if (!stored) return { totalActions: 0, recentActions: [] };
    
    const logs: ActivityLog[] = JSON.parse(stored);
    return {
      totalActions: logs.length,
      recentActions: logs.slice(0, 10),
      actionTypes: logs.reduce((acc, log) => {
        acc[log.action] = (acc[log.action] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };
  } catch (error) {
    console.error("Failed to get activity stats:", error);
    return { totalActions: 0, recentActions: [] };
  }
}

/**
 * Format reading summary for display
 */
export function formatReadingSummary(reading: ReadingRecord): string {
  const date = new Date(reading.timestamp).toLocaleDateString();
  const time = new Date(reading.timestamp).toLocaleTimeString();
  return `${reading.engineName} - ${date} ${time} (${reading.executionTime}ms)`;
}

/**
 * Seed initial readings for demo purposes
 */
export async function seedInitialReadings(): Promise<void> {
  const mockReadings: ReadingRecord[] = [
    {
      id: "seed_1",
      timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      engineId: "numerology",
      engineName: "Kazuhana Numerology",
      input: { name: "Demo User", birthDate: "1990-01-01" },
      result: {
        engine: "numerology",
        data: { lifePathNumber: 7, soulNumber: 3, destinyNumber: 9 },
        interpretation: {
          summary: "Numerological analysis complete",
          detailed: "Life path analysis reveals spiritual insights",
          insights: ["Strong intuitive abilities", "Natural wisdom seeker"],
          recommendations: ["Trust your inner guidance", "Embrace spiritual learning"]
        },
        timestamp: new Date().toISOString(),
        cached: false
      },
      userProfile: {
        fullName: "Demo User",
        birthDate: "1990-01-01",
        birthTime: "12:00",
        birthLocation: "Tokyo, Japan",
        timezone: "Asia/Tokyo"
      },
      executionTime: 150,
      metadata: {
        version: "1.0.0",
        source: "seed_data",
        cached: false
      }
    }
  ];
  
  await LocalStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(mockReadings));
}

/**
 * Sync pending readings (placeholder for future API integration)
 */
export async function syncPendingReadings(): Promise<{ success: boolean; synced: number }> {
  // Placeholder for future API sync functionality
  return { success: true, synced: 0 };
}

/**
 * Get sync status
 */
export async function getSyncStatus(): Promise<{ lastSync: string; pending: number }> {
  try {
    const stored = await LocalStorage.getItem<string>(STORAGE_KEYS.SYNC_STATUS);
    if (!stored) {
      return { lastSync: "Never", pending: 0 };
    }
    return JSON.parse(stored);
  } catch (error) {
    return { lastSync: "Error", pending: 0 };
  }
}

/**
 * Export readings as JSON
 */
export async function exportReadings(): Promise<string> {
  const readings = await getReadingHistory();
  const stats = await getReadingStatistics();
  const activity = await getUserActivityStats();
  
  return JSON.stringify({
    exportDate: new Date().toISOString(),
    readings,
    statistics: stats,
    activity
  }, null, 2);
}

/**
 * Import readings from JSON
 */
export async function importReadings(jsonData: string): Promise<{ success: boolean; imported: number }> {
  try {
    const data = JSON.parse(jsonData);
    if (data.readings && Array.isArray(data.readings)) {
      await LocalStorage.setItem(STORAGE_KEYS.READINGS, JSON.stringify(data.readings));
      return { success: true, imported: data.readings.length };
    }
    return { success: false, imported: 0 };
  } catch (error) {
    console.error("Failed to import readings:", error);
    return { success: false, imported: 0 };
  }
}

/**
 * Get analytics summary
 */
export async function getAnalyticsSummary(): Promise<any> {
  const stats = await getReadingStatistics();
  const activity = await getUserActivityStats();
  const syncStatus = await getSyncStatus();
  
  return {
    readings: stats,
    activity,
    sync: syncStatus,
    storage: {
      totalItems: (stats?.totalReadings || 0) + activity.totalActions,
      lastUpdate: stats?.lastActivity || "Never"
    }
  };
}