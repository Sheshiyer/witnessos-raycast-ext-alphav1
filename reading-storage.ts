/**
 * Reading Storage & Persistence - WitnessOS Raycast Extension
 * 
 * Handles automatic storage of consciousness engine calculations,
 * reading history retrieval, and user activity tracking.
 */

import { getPreferenceValues, LocalStorage } from '@raycast/api';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface ReadingRecord {
  id?: string;
  userId: number;
  engineName: string;
  inputParameters: Record<string, any>;
  result: any;
  metadata: {
    source: 'raycast_extension';
    timestamp: string;
    executionTime: number;
    version: string;
  };
}

export interface UserAction {
  userId: number;
  action: string;
  source: 'raycast_extension';
  metadata: {
    engineName?: string;
    executionTime?: number;
    success: boolean;
    timestamp: string;
    [key: string]: any;
  };
}

export interface ReadingHistoryOptions {
  limit?: number;
  timeRange?: string;
  engine?: string;
  includeMetadata?: boolean;
}

export interface UsageStatistics {
  totalReadings: number;
  engineBreakdown: Record<string, number>;
  averageExecutionTime: number;
  successRate: number;
  mostActiveDay: string;
  streakDays: number;
  favoriteEngines: string[];
  peakUsageHours: number[];
}

// ============================================================================
// MOCK DATA FOR DEVELOPMENT
// ============================================================================

const MOCK_READINGS: ReadingRecord[] = [
  {
    id: "reading_1",
    userId: 1,
    engineName: "numerology",
    inputParameters: { birth_date: "1991-08-13", full_name: "Sheshnarayan Iyer" },
    result: {
      engine_name: "numerology",
      formatted_output: "🔢 NUMEROLOGY ANALYSIS\n\nLife Path: 7 - The Seeker\nExpression: 3 - The Creative Communicator\nSoul Urge: 9 - Universal Love",
      data: { life_path: 7, expression: 3, soul_urge: 9 }
    },
    metadata: {
      source: 'raycast_extension',
      timestamp: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      executionTime: 1250,
      version: '1.0.0'
    }
  },
  {
    id: "reading_2", 
    userId: 1,
    engineName: "tarot",
    inputParameters: { question: "What guidance do I need today?" },
    result: {
      engine_name: "tarot",
      formatted_output: "🔮 TAROT READING\n\n1. The Hermit - Past: Soul searching\n2. Three of Cups - Present: Celebration\n3. The Star - Future: Hope and inspiration",
      data: { cards: [{ name: "The Hermit" }, { name: "Three of Cups" }, { name: "The Star" }] }
    },
    metadata: {
      source: 'raycast_extension',
      timestamp: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
      executionTime: 980,
      version: '1.0.0'
    }
  },
  {
    id: "reading_3",
    userId: 1,
    engineName: "biorhythm",
    inputParameters: { birth_date: "1991-08-13", target_date: new Date().toISOString().split('T')[0] },
    result: {
      engine_name: "biorhythm",
      formatted_output: "🌊 BIORHYTHM ANALYSIS\n\nPhysical: 85% - High energy\nEmotional: 72% - Balanced\nIntellectual: 91% - Peak performance",
      data: { physical: 85, emotional: 72, intellectual: 91 }
    },
    metadata: {
      source: 'raycast_extension',
      timestamp: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
      executionTime: 750,
      version: '1.0.0'
    }
  }
];

const MOCK_STATISTICS: UsageStatistics = {
  totalReadings: 247,
  engineBreakdown: {
    numerology: 85,
    tarot: 62,
    biorhythm: 45,
    human_design: 35,
    iching: 20
  },
  averageExecutionTime: 1350,
  successRate: 0.98,
  mostActiveDay: "2025-01-28",
  streakDays: 12,
  favoriteEngines: ["numerology", "tarot", "biorhythm"],
  peakUsageHours: [8, 9, 20, 21]
};

// ============================================================================
// STORAGE FUNCTIONS
// ============================================================================

/**
 * Store a reading to the backend with local fallback
 */
export async function storeReading(reading: Omit<ReadingRecord, 'id' | 'userId'>): Promise<string> {
  try {
    const preferences = getPreferenceValues<{ adminUserId?: string }>();
    const userId = parseInt(preferences.adminUserId || '1');
    
    const readingWithUser: ReadingRecord = {
      ...reading,
      userId,
      id: `reading_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    };
    
    // Always store locally first (fallback system)
    await storeReadingLocally(readingWithUser);
    
    // Try to sync to backend
    try {
      await syncReadingToBackend(readingWithUser);
      // Mark as synced
      await markReadingAsSynced(readingWithUser.id!);
    } catch (backendError) {
      console.warn('Backend sync failed, reading stored locally:', backendError);
      // Mark for later sync
      await markReadingForSync(readingWithUser.id!);
    }
    
    return readingWithUser.id!;
  } catch (error) {
    console.error('Failed to store reading:', error);
    throw error;
  }
}

/**
 * Store reading locally as fallback
 */
async function storeReadingLocally(reading: ReadingRecord): Promise<void> {
  try {
    // Store individual reading
    await LocalStorage.setItem(`reading_${reading.id}`, JSON.stringify(reading));
    
    // Update readings list
    const existingReadings = await getStoredReadings();
    existingReadings.unshift(reading);
    await LocalStorage.setItem('readings_list', JSON.stringify(existingReadings));
    
    console.log(`Reading stored locally: ${reading.id}`);
  } catch (error) {
    console.error('Failed to store reading locally:', error);
    throw error;
  }
}

/**
 * Sync reading to backend (placeholder)
 */
async function syncReadingToBackend(reading: ReadingRecord): Promise<void> {
  // TODO: Implement actual backend sync
  // For now, just simulate success
  console.log(`Would sync reading to backend: ${reading.id}`);
}

/**
 * Sync all pending readings to backend when connection restored
 */
export async function syncPendingReadings(): Promise<{ synced: number; failed: number }> {
  let synced = 0;
  let failed = 0;
  
  try {
    const pendingReadings = await getPendingSyncReadings();
    const allReadings = await getStoredReadings();
    
    for (const readingId of pendingReadings) {
      const reading = allReadings.find(r => r.id === readingId);
      if (reading) {
        try {
          await syncReadingToBackend(reading);
          await markReadingAsSynced(readingId);
          await removePendingSync(readingId);
          synced++;
        } catch (error) {
          console.error(`Failed to sync reading ${readingId}:`, error);
          failed++;
        }
      }
    }
    
    console.log(`Sync completed: ${synced} synced, ${failed} failed`);
    return { synced, failed };
  } catch (error) {
    console.error('Sync process failed:', error);
    return { synced, failed };
  }
}

/**
 * Remove reading from pending sync list
 */
async function removePendingSync(readingId: string): Promise<void> {
  try {
    const pendingSync = await getPendingSyncReadings();
    pendingSync.delete(readingId);
    await LocalStorage.setItem('pending_sync_readings', JSON.stringify([...pendingSync]));
  } catch (error) {
    console.error('Failed to remove pending sync:', error);
  }
}

/**
 * Get sync status for readings
 */
export async function getSyncStatus(): Promise<{ total: number; synced: number; pending: number }> {
  try {
    const allReadings = await getStoredReadings();
    const syncedReadings = await getSyncedReadings();
    const pendingReadings = await getPendingSyncReadings();
    
    return {
      total: allReadings.length,
      synced: syncedReadings.size,
      pending: pendingReadings.size
    };
  } catch (error) {
    console.error('Failed to get sync status:', error);
    return { total: 0, synced: 0, pending: 0 };
  }
}

/**
 * Mark reading as synced
 */
async function markReadingAsSynced(readingId: string): Promise<void> {
  try {
    const syncedReadings = await getSyncedReadings();
    syncedReadings.add(readingId);
    await LocalStorage.setItem('synced_readings', JSON.stringify([...syncedReadings]));
  } catch (error) {
    console.error('Failed to mark reading as synced:', error);
  }
}

/**
 * Mark reading for later sync
 */
async function markReadingForSync(readingId: string): Promise<void> {
  try {
    const pendingSync = await getPendingSyncReadings();
    pendingSync.add(readingId);
    await LocalStorage.setItem('pending_sync_readings', JSON.stringify([...pendingSync]));
  } catch (error) {
    console.error('Failed to mark reading for sync:', error);
  }
}

/**
 * Get synced readings set
 */
async function getSyncedReadings(): Promise<Set<string>> {
  try {
    const stored = await LocalStorage.getItem('synced_readings');
    if (stored && typeof stored === 'string') {
      return new Set(JSON.parse(stored));
    }
    return new Set();
  } catch (error) {
    return new Set();
  }
}

/**
 * Get pending sync readings set
 */
async function getPendingSyncReadings(): Promise<Set<string>> {
  try {
    const stored = await LocalStorage.getItem('pending_sync_readings');
    if (stored && typeof stored === 'string') {
      return new Set(JSON.parse(stored));
    }
    return new Set();
  } catch (error) {
    return new Set();
  }
}

/**
 * Get all stored readings from LocalStorage
 */
async function getStoredReadings(): Promise<ReadingRecord[]> {
  try {
    const stored = await LocalStorage.getItem('readings_list');
    if (stored && typeof stored === 'string') {
      return JSON.parse(stored);
    }
    return [];
  } catch (error) {
    console.error('Failed to get stored readings:', error);
    return [];
  }
}

/**
 * Seed initial readings from mock data into LocalStorage
 */
export async function seedInitialReadings(): Promise<void> {
  try {
    console.log('Seeding initial readings from mock data...');
    
    // Store each mock reading individually
    for (const reading of MOCK_READINGS) {
      await storeReadingLocally(reading);
    }
    
    console.log(`Seeded ${MOCK_READINGS.length} initial readings`);
  } catch (error) {
    console.error('Failed to seed initial readings:', error);
  }
}

/**
 * Parse time range string to milliseconds
 */
function parseTimeRange(timeRange: string): number {
  const timeRangeMap: Record<string, number> = {
    '1d': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
    '90d': 90 * 24 * 60 * 60 * 1000,
    '1y': 365 * 24 * 60 * 60 * 1000
  };
  return timeRangeMap[timeRange] || timeRangeMap['30d'];
}

/**
 * Calculate consecutive days streak from reading dates
 */
function calculateStreakDays(readingDates: string[]): number {
  if (readingDates.length === 0) return 0;
  
  const uniqueDates = [...new Set(readingDates)].sort().reverse(); // Most recent first
  const today = new Date().toISOString().split('T')[0];
  
  let streak = 0;
  let expectedDate = new Date(today);
  
  for (const dateStr of uniqueDates) {
    const readingDate = new Date(dateStr);
    const expectedDateStr = expectedDate.toISOString().split('T')[0];
    
    if (dateStr === expectedDateStr) {
      streak++;
      expectedDate.setDate(expectedDate.getDate() - 1); // Move to previous day
    } else {
      break;
    }
  }
  
  return streak;
}

/**
 * Get reading history from storage and backend
 */
export async function getReadingHistory(options: ReadingHistoryOptions = {}): Promise<ReadingRecord[]> {
  try {
    // Get stored readings first
    let readings = await getStoredReadings();
    
    // If no stored readings, seed with initial readings and return them
    if (readings.length === 0) {
      await seedInitialReadings();
      readings = await getStoredReadings();
    }
    
    // Apply engine filter
    if (options.engine) {
      readings = readings.filter(r => r.engineName === options.engine);
    }
    
    // Apply time range filter
    if (options.timeRange) {
      const now = new Date();
      const timeRangeMs = parseTimeRange(options.timeRange);
      const cutoffDate = new Date(now.getTime() - timeRangeMs);
      readings = readings.filter(r => new Date(r.metadata.timestamp) >= cutoffDate);
    }
    
    // Apply limit
    if (options.limit) {
      readings = readings.slice(0, options.limit);
    }
    
    return readings;
  } catch (error) {
    console.error('Reading history fetch failed:', error);
    return [];
  }
}

/**
 * Get a specific reading by ID
 */
export async function getReading(readingId: string): Promise<ReadingRecord | null> {
  try {
    const stored = await LocalStorage.getItem(`reading_${readingId}`);
    if (stored && typeof stored === 'string') {
      return JSON.parse(stored);
    }
    return null;
  } catch (error) {
    console.error('Reading fetch failed:', error);
    return null;
  }
}

/**
 * Get reading statistics with real-time calculation
 */
export async function getReadingStatistics(timeRange: string = '30d'): Promise<UsageStatistics | null> {
  try {
    const readings = await getReadingHistory({ timeRange });
    
    if (readings.length === 0) {
      return null; // Return null if no readings available
    }
    
    // Calculate real statistics
    const engineBreakdown: Record<string, number> = {};
    let totalExecutionTime = 0;
    const dailyReadings: Record<string, number> = {};
    const hourlyReadings: Record<number, number> = {};
    
    readings.forEach(reading => {
      // Engine breakdown
      engineBreakdown[reading.engineName] = (engineBreakdown[reading.engineName] || 0) + 1;
      
      // Execution time
      totalExecutionTime += reading.metadata.executionTime || 0;
      
      // Daily readings
      const date = reading.metadata.timestamp.split('T')[0];
      dailyReadings[date] = (dailyReadings[date] || 0) + 1;
      
      // Hourly readings for peak usage calculation
      const hour = new Date(reading.metadata.timestamp).getHours();
      hourlyReadings[hour] = (hourlyReadings[hour] || 0) + 1;
    });
    
    // Find most active day
    const mostActiveDay = Object.entries(dailyReadings)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || new Date().toISOString().split('T')[0];
    
    // Calculate streak days
    const streakDays = calculateStreakDays(Object.keys(dailyReadings));
    
    // Get favorite engines (top 3)
    const favoriteEngines = Object.entries(engineBreakdown)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([engine]) => engine);
    
    // Calculate real peak usage hours (top 4 most active hours)
    const peakUsageHours = Object.entries(hourlyReadings)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 4)
      .map(([hour]) => parseInt(hour))
      .sort((a, b) => a - b); // Sort chronologically
    
    return {
      totalReadings: readings.length,
      engineBreakdown,
      averageExecutionTime: readings.length > 0 ? Math.round(totalExecutionTime / readings.length) : 0,
      successRate: 1.0, // Assume all stored readings are successful
      mostActiveDay,
      streakDays,
      favoriteEngines,
      peakUsageHours: peakUsageHours.length > 0 ? peakUsageHours : [8, 9, 20, 21] // Fallback to default if no data
    };
  } catch (error) {
    console.error('Statistics calculation failed:', error);
    return null;
  }
}

/**
 * Log user action for analytics with comprehensive tracking
 */
export async function logAction(action: string, metadata: Record<string, any> = {}): Promise<void> {
  try {
    const preferences = getPreferenceValues<{ adminUserId?: string }>();
    const userId = parseInt(preferences.adminUserId || '1');
    
    const actionRecord: UserAction = {
      userId,
      action,
      source: 'raycast_extension',
      metadata: {
        ...metadata,
        timestamp: new Date().toISOString(),
        success: metadata.success !== false, // Default to true unless explicitly false
        sessionId: await getSessionId(),
        platform: 'raycast',
        version: '1.0.0'
      }
    };
    
    // Store action locally
    await storeActionLocally(actionRecord);
    
    // Try to send to analytics backend
    try {
      await sendActionToAnalytics(actionRecord);
    } catch (analyticsError) {
      console.warn('Analytics backend failed, action stored locally:', analyticsError);
    }
    
    console.log(`Action logged: ${action}`, metadata);
  } catch (error) {
    console.error('Action logging failed:', error);
  }
}

/**
 * Store action locally for analytics
 */
async function storeActionLocally(action: UserAction): Promise<void> {
  try {
    const existingActions = await getStoredActions();
    existingActions.push(action);
    
    // Keep only last 1000 actions to prevent storage bloat
    if (existingActions.length > 1000) {
      existingActions.splice(0, existingActions.length - 1000);
    }
    
    await LocalStorage.setItem('user_actions', JSON.stringify(existingActions));
  } catch (error) {
    console.error('Failed to store action locally:', error);
  }
}

/**
 * Get stored actions from local storage
 */
async function getStoredActions(): Promise<UserAction[]> {
  try {
    const stored = await LocalStorage.getItem('user_actions');
    if (stored && typeof stored === 'string') {
      return JSON.parse(stored);
    }
    return [];
  } catch (error) {
    return [];
  }
}

/**
 * Send action to analytics backend (placeholder)
 */
async function sendActionToAnalytics(action: UserAction): Promise<void> {
  // TODO: Implement actual analytics backend
  console.log('Would send to analytics:', action.action);
}

/**
 * Get or create session ID
 */
async function getSessionId(): Promise<string> {
  try {
    let sessionId = await LocalStorage.getItem('session_id');
    if (!sessionId || typeof sessionId !== 'string') {
      sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      await LocalStorage.setItem('session_id', sessionId);
    }
    return sessionId;
  } catch (error) {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Get analytics summary
 */
export async function getAnalyticsSummary(timeRange: string = '7d'): Promise<{
  totalActions: number;
  actionBreakdown: Record<string, number>;
  successRate: number;
  mostActiveHours: number[];
}> {
  try {
    const actions = await getStoredActions();
    const cutoffTime = Date.now() - parseTimeRange(timeRange);
    
    const recentActions = actions.filter(action => 
      new Date(action.metadata.timestamp).getTime() > cutoffTime
    );
    
    const actionBreakdown: Record<string, number> = {};
    let successCount = 0;
    const hourCounts: Record<number, number> = {};
    
    recentActions.forEach(action => {
      // Count actions by type
      actionBreakdown[action.action] = (actionBreakdown[action.action] || 0) + 1;
      
      // Count successes
      if (action.metadata.success) {
        successCount++;
      }
      
      // Count by hour
      const hour = new Date(action.metadata.timestamp).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });
    
    // Find most active hours
    const mostActiveHours = Object.entries(hourCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3)
      .map(([hour]) => parseInt(hour));
    
    return {
      totalActions: recentActions.length,
      actionBreakdown,
      successRate: recentActions.length > 0 ? successCount / recentActions.length : 0,
      mostActiveHours
    };
  } catch (error) {
    console.error('Failed to get analytics summary:', error);
    return {
      totalActions: 0,
      actionBreakdown: {},
      successRate: 0,
      mostActiveHours: []
    };
  }
}

/**
 * Get user activity statistics
 */
export async function getUserActivityStats(timeRange: string = '30d'): Promise<any> {
  try {
    const readings = await getReadingHistory({ timeRange });
    return {
      totalActions: readings.length,
      uniqueDays: new Set(readings.map(r => r.metadata.timestamp.split('T')[0])).size,
      averagePerDay: readings.length / 30,
      mostUsedEngine: readings.reduce((acc, r) => {
        acc[r.engineName] = (acc[r.engineName] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    };
  } catch (error) {
    console.error('Activity stats failed:', error);
    return null;
  }
}

/**
 * Wrapper function that handles calculation and automatic storage
 */
export async function calculateWithStorage(
  engineName: string,
  inputParameters: Record<string, any>,
  calculateFunction: () => Promise<any>
): Promise<{ result: any; readingId?: string }> {
  const startTime = Date.now();
  
  try {
    // Log calculation start
    await logAction('calculation_started', {
      engineName,
      inputParameters,
      timestamp: new Date().toISOString()
    });
    
    // Perform the calculation
    const result = await calculateFunction();
    const executionTime = Date.now() - startTime;
    
    // Log calculation completion
    await logAction('calculation_completed', {
      engineName,
      executionTime,
      success: true,
      timestamp: new Date().toISOString()
    });
    
    // Store the reading
    try {
      const readingId = await storeReading({
        engineName,
        inputParameters,
        result,
        metadata: {
          source: 'raycast_extension',
          timestamp: new Date().toISOString(),
          executionTime,
          version: '1.0.0'
        }
      });
      
      return { result, readingId };
    } catch (storageError) {
      console.error('Storage failed, but calculation succeeded:', storageError);
      return { result };
    }
    
  } catch (error) {
    const executionTime = Date.now() - startTime;
    
    // Log calculation failure
    await logAction('calculation_failed', {
      engineName,
      executionTime,
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    });
    
    throw error;
  }
}

/**
 * Format reading summary for display
 */
export function formatReadingSummary(reading: ReadingRecord): string {
  const date = new Date(reading.metadata.timestamp).toLocaleDateString();
  const time = new Date(reading.metadata.timestamp).toLocaleTimeString();
  return `${reading.engineName.toUpperCase()} - ${date} at ${time} (${reading.metadata.executionTime}ms)`;
}

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

export default {
  // Core storage functions
  storeReading,
  getReadingHistory,
  getReading,
  getReadingStatistics,
  
  // Action logging & analytics
  logAction,
  getUserActivityStats,
  getAnalyticsSummary,
  
  // Sync functions
  syncPendingReadings,
  getSyncStatus,
  
  // Calculation wrapper
  calculateWithStorage,
  formatReadingSummary,
  
  // Data management
  clearAllData,
  exportReadings,
  importReadings,
  seedInitialReadings
};

/**
 * Export readings data for backup/portability
 */
export async function exportReadings(format: 'json' | 'csv' = 'json'): Promise<string> {
  try {
    const readings = await getStoredReadings();
    const actions = await getStoredActions();
    const syncStatus = await getSyncStatus();
    
    const exportData = {
      metadata: {
        exportDate: new Date().toISOString(),
        version: '1.0.0',
        totalReadings: readings.length,
        totalActions: actions.length,
        syncStatus
      },
      readings,
      actions
    };
    
    if (format === 'json') {
      return JSON.stringify(exportData, null, 2);
    } else {
      // CSV format for readings only
      const csvHeaders = 'ID,Engine,Date,ExecutionTime,Success\n';
      const csvRows = readings.map(r => 
        `${r.id},${r.engineName},${r.metadata.timestamp},${r.metadata.executionTime},true`
      ).join('\n');
      return csvHeaders + csvRows;
    }
  } catch (error) {
    console.error('Failed to export readings:', error);
    throw error;
  }
}

/**
 * Import readings data from backup
 */
export async function importReadings(data: string, format: 'json' | 'csv' = 'json'): Promise<{
  imported: number;
  skipped: number;
  errors: number;
}> {
  let imported = 0;
  let skipped = 0;
  let errors = 0;
  
  try {
    if (format === 'json') {
      const importData = JSON.parse(data);
      const existingReadings = await getStoredReadings();
      const existingIds = new Set(existingReadings.map(r => r.id));
      
      for (const reading of importData.readings || []) {
        try {
          if (existingIds.has(reading.id)) {
            skipped++;
            continue;
          }
          
          await storeReadingLocally(reading);
          imported++;
        } catch (error) {
          console.error(`Failed to import reading ${reading.id}:`, error);
          errors++;
        }
      }
      
      // Also import actions if available
      if (importData.actions) {
        const existingActions = await getStoredActions();
        for (const action of importData.actions) {
          existingActions.push(action);
        }
        await LocalStorage.setItem('user_actions', JSON.stringify(existingActions));
      }
    }
    
    console.log(`Import completed: ${imported} imported, ${skipped} skipped, ${errors} errors`);
    return { imported, skipped, errors };
  } catch (error) {
    console.error('Import failed:', error);
    throw error;
  }
}

/**
 * Clear all local data (for reset/cleanup)
 */
export async function clearAllData(): Promise<void> {
  try {
    await LocalStorage.removeItem('readings_list');
    await LocalStorage.removeItem('user_actions');
    await LocalStorage.removeItem('synced_readings');
    await LocalStorage.removeItem('pending_sync_readings');
    await LocalStorage.removeItem('session_id');
    
    // Clear individual reading items
    const readings = await getStoredReadings();
    for (const reading of readings) {
      await LocalStorage.removeItem(`reading_${reading.id}`);
    }
    
    console.log('All local data cleared');
  } catch (error) {
    console.error('Failed to clear data:', error);
    throw error;
  }
}
