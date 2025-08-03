// WitnessOS Raycast Extension - Cache Management Interface
// UI for clearing caches and rebuilding extension

import React, { useState } from "react";
import { Detail, ActionPanel, Action, Toast, showToast, Icon } from "@raycast/api";
import { 
  clearAllCaches, 
  rebuildExtension, 
  getCacheStatistics, 
  clearCacheByPattern,
  CacheManagementResult 
} from "../utils/cache-management";

interface CacheManagementProps {
  onComplete?: () => void;
}

export function CacheManagement({ onComplete }: CacheManagementProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [lastResult, setLastResult] = useState<CacheManagementResult | null>(null);
  const [cacheStats, setCacheStats] = useState<any>(null);

  const handleClearAllCaches = async () => {
    setIsLoading(true);
    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "🧹 Clearing All Caches",
        message: "This may take a moment...",
      });

      const result = await clearAllCaches();
      setLastResult(result);

      if (result.success) {
        await showToast({
          style: Toast.Style.Success,
          title: "✅ Caches Cleared Successfully",
          message: `Cleared ${result.totalItemsCleared} cache items`,
        });
      } else {
        await showToast({
          style: Toast.Style.Failure,
          title: "⚠️ Cache Clear Completed with Errors",
          message: `${result.errors.length} errors occurred`,
        });
      }
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "❌ Cache Clear Failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRebuildExtension = async () => {
    setIsLoading(true);
    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "🔄 Rebuilding Extension",
        message: "Clearing caches and reinitializing...",
      });

      const result = await rebuildExtension();
      setLastResult(result);

      if (result.success) {
        await showToast({
          style: Toast.Style.Success,
          title: "✅ Extension Rebuilt Successfully",
          message: "All caches cleared and extension reinitialized",
        });
        onComplete?.();
      } else {
        await showToast({
          style: Toast.Style.Failure,
          title: "⚠️ Rebuild Completed with Errors",
          message: `${result.errors.length} errors occurred`,
        });
      }
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "❌ Extension Rebuild Failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetCacheStats = async () => {
    setIsLoading(true);
    try {
      const stats = await getCacheStatistics();
      setCacheStats(stats);
      
      await showToast({
        style: Toast.Style.Success,
        title: "📊 Cache Statistics Retrieved",
        message: `${stats.totalEstimatedSize} total cache items found`,
      });
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "❌ Failed to Get Cache Stats",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearEngineCache = async () => {
    setIsLoading(true);
    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "🎯 Clearing Engine Cache",
        message: "Clearing consciousness engine data...",
      });

      const result = await clearCacheByPattern("engine|consciousness|calculation");
      setLastResult(result);

      if (result.success) {
        await showToast({
          style: Toast.Style.Success,
          title: "✅ Engine Cache Cleared",
          message: "Consciousness engine cache cleared",
        });
      } else {
        await showToast({
          style: Toast.Style.Failure,
          title: "⚠️ Engine Cache Clear Failed",
          message: result.errors.join(", "),
        });
      }
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "❌ Engine Cache Clear Failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateMarkdown = () => {
    let markdown = `# 🧹 Cache Management & Extension Rebuild

`;
    
    markdown += `## 🎯 Available Actions

`;
    markdown += `### 🔄 **Full Extension Rebuild** (Recommended)
`;
    markdown += `- Clears all caches completely\n`;
    markdown += `- Reinitializes extension from scratch\n`;
    markdown += `- Reloads consciousness engines\n`;
    markdown += `- **Use this for complete refresh**\n\n`;
    
    markdown += `### 🧹 **Clear All Caches**\n`;
    markdown += `- API cache (memory + persistent)\n`;
    markdown += `- LocalStorage data\n`;
    markdown += `- Reading history\n`;
    markdown += `- User profile cache\n\n`;
    
    markdown += `### 🎯 **Clear Engine Cache Only**\n`;
    markdown += `- Consciousness engine calculations\n`;
    markdown += `- Preserves user data and settings\n\n`;
    
    markdown += `### 📊 **View Cache Statistics**\n`;
    markdown += `- Current cache usage\n`;
    markdown += `- Memory statistics\n`;
    markdown += `- Storage breakdown\n\n`;

    if (cacheStats) {
      markdown += `## 📊 Current Cache Statistics\n\n`;
      markdown += `- **API Cache Entries**: ${cacheStats.apiCacheStats?.memoryEntries || 0}\n`;
      markdown += `- **Memory Cache Size**: ${cacheStats.apiCacheStats?.memorySize || 0}\n`;
      markdown += `- **Hit Rate**: ${((cacheStats.apiCacheStats?.hitRate || 0) * 100).toFixed(1)}%\n`;
      markdown += `- **LocalStorage Items**: ${cacheStats.localStorageItems.length}\n`;
      markdown += `- **Total Estimated Size**: ${cacheStats.totalEstimatedSize} items\n\n`;
      
      if (cacheStats.localStorageItems.length > 0) {
        markdown += `### LocalStorage Items:\n`;
        cacheStats.localStorageItems.forEach((item: string) => {
          markdown += `- \`${item}\`\n`;
        });
        markdown += `\n`;
      }
      
      if (cacheStats.apiCacheStats?.mostAccessed?.length > 0) {
        markdown += `### Most Accessed Cache Keys:\n`;
        cacheStats.apiCacheStats.mostAccessed.forEach((item: any) => {
          markdown += `- \`${item.key}\` (${item.accessCount} accesses)\n`;
        });
        markdown += `\n`;
      }
    }

    if (lastResult) {
      markdown += `## 📋 Last Operation Result\n\n`;
      markdown += `- **Status**: ${lastResult.success ? '✅ Success' : '⚠️ Partial Success'}\n`;
      markdown += `- **Timestamp**: ${new Date(lastResult.timestamp).toLocaleString()}\n`;
      markdown += `- **Items Cleared**: ${lastResult.totalItemsCleared}\n\n`;
      
      if (lastResult.clearedCaches.length > 0) {
        markdown += `### ✅ Successfully Cleared:\n`;
        lastResult.clearedCaches.forEach(cache => {
          markdown += `- ${cache}\n`;
        });
        markdown += `\n`;
      }
      
      if (lastResult.errors.length > 0) {
        markdown += `### ⚠️ Errors Encountered:\n`;
        lastResult.errors.forEach(error => {
          markdown += `- ${error}\n`;
        });
        markdown += `\n`;
      }
    }

    markdown += `## ⚠️ Important Notes\n\n`;
    markdown += `- **Full Rebuild**: Recommended for troubleshooting issues\n`;
    markdown += `- **Data Loss**: User profile and API tokens will be preserved\n`;
    markdown += `- **Performance**: Cache clearing improves performance and fixes issues\n`;
    markdown += `- **Frequency**: Only clear caches when experiencing problems\n\n`;
    
    markdown += `## 🔮 Spiritual Energy Optimization\n\n`;
    markdown += `*"Like clearing the mind in meditation, clearing caches purifies the digital consciousness and allows fresh spiritual energy to flow through the extension."*\n\n`;
    markdown += `**清浄化** (Seijōka) - Purification through digital cleansing 🧘‍♀️✨`;

    return markdown;
  };

  return (
    <Detail
      isLoading={isLoading}
      markdown={generateMarkdown()}
      actions={
        <ActionPanel>
          <ActionPanel.Section title="Cache Management">
            <Action
              title="🔄 Full Extension Rebuild"
              icon={Icon.ArrowClockwise}
              onAction={handleRebuildExtension}
            />
            <Action
              title="🧹 Clear All Caches"
              icon={Icon.Trash}
              onAction={handleClearAllCaches}
            />
            <Action
              title="🎯 Clear Engine Cache Only"
              icon={Icon.Circle}
              onAction={handleClearEngineCache}
            />
          </ActionPanel.Section>
          <ActionPanel.Section title="Diagnostics">
            <Action
              title="📊 View Cache Statistics"
              icon={Icon.BarChart}
              onAction={handleGetCacheStats}
            />
          </ActionPanel.Section>
          {onComplete && (
            <ActionPanel.Section title="Navigation">
              <Action
                title="↩️ Return to Dashboard"
                icon={Icon.ArrowLeft}
                onAction={onComplete}
              />
            </ActionPanel.Section>
          )}
        </ActionPanel>
      }
    />
  );
}