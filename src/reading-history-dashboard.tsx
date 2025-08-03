/**
 * Reading History Dashboard - WitnessOS Raycast Extension
 * View and manage consciousness reading history with timelines and analytics
 */

import { List, ActionPanel, Action, Icon, Color, showToast, Toast, Detail, useNavigation } from "@raycast/api";
import { useState, useEffect } from "react";
import { getReadingHistory, getReadingStatistics, formatReadingSummary } from "../reading-storage";
import type { ReadingRecord, UsageStatistics } from "../reading-storage";
import { SpiritualErrorBoundary } from "./components/ErrorBoundary";

interface ReadingHistoryState {
  readings: ReadingRecord[];
  statistics: UsageStatistics | null;
  loading: boolean;
  error: string | null;
  timeRange: string;
}

function ReadingHistoryDashboardComponent() {
  const [state, setState] = useState<ReadingHistoryState>({
    readings: [],
    statistics: null,
    loading: true,
    error: null,
    timeRange: "30d"
  });

  const { push } = useNavigation();

  /**
   * Load reading history and statistics
   */
  async function loadReadingHistory(timeRange: string = "30d") {
    setState(prev => ({ ...prev, loading: true, error: null, timeRange }));

    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "Loading Reading History...",
        message: "Retrieving consciousness journey data"
      });

      const [readings, statistics] = await Promise.all([
        getReadingHistory({ 
          limit: 100, 
          timeRange, 
          includeMetadata: true 
        }),
        getReadingStatistics(timeRange)
      ]);

      setState(prev => ({
        ...prev,
        readings,
        statistics,
        loading: false
      }));

      await showToast({
        style: Toast.Style.Success,
        title: "History Loaded",
        message: `Found ${readings.length} readings`
      });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage
      }));

      await showToast({
        style: Toast.Style.Failure,
        title: "Loading Failed",
        message: errorMessage
      });
    }
  }

  /**
   * Refresh statistics only
   */
  async function refreshStatistics() {
    try {
      const statistics = await getReadingStatistics(state.timeRange);
      setState(prev => ({ ...prev, statistics }));
    } catch (error) {
      console.error('Failed to refresh statistics:', error);
    }
  }

  /**
   * Load data on component mount
   */
  useEffect(() => {
    loadReadingHistory();
  }, []);

  /**
   * Get engine icon
   */
  function getEngineIcon(engineName: string): string {
    const icons: Record<string, string> = {
      numerology: "🌸",
      biorhythm: "🌊", 
      human_design: "🎯",
      tarot: "🔮",
      iching: "☯️",
      gene_keys: "🔑",
      enneagram: "⭕",
      vimshottari: "🪐",
      sacred_geometry: "📐",
      sigil_forge: "✨"
    };
    return icons[engineName] || "⚔️";
  }

  /**
   * Get engine display name
   */
  function getEngineDisplayName(engineName: string): string {
    const names: Record<string, string> = {
      numerology: "Kazuhana (数花) - Number Flower",
      biorhythm: "Seimei no Nami (生命の波) - Life Wave",
      human_design: "Tamashii no Sekkei (魂の設計) - Soul Blueprint", 
      tarot: "Mirai no Kagami (未来の鏡) - Mirror of Futures",
      iching: "Kodai no Koe (古代の声) - Ancient Voice",
      gene_keys: "Iden no Kagi (遺伝の鍵) - Genetic Keys",
      enneagram: "Kyūkaku no Michi (九角の道) - Nine-Angled Path",
      vimshottari: "Jikan no Nagare (時間の流れ) - Time Flow",
      sacred_geometry: "Shinsei Kikagaku (神聖幾何学) - Sacred Geometry",
      sigil_forge: "Shirushi no Tanren (印の鍛錬) - Sigil Forge"
    };
    return names[engineName] || engineName.toUpperCase();
  }

  /**
   * Format reading date
   */
  function formatReadingDate(timestamp: string): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  }

  /**
   * Group readings by date
   */
  function groupReadingsByDate(readings: ReadingRecord[]): Record<string, ReadingRecord[]> {
    return readings.reduce((groups, reading) => {
      const date = formatReadingDate(reading.metadata.timestamp);
      if (!groups[date]) groups[date] = [];
      groups[date].push(reading);
      return groups;
    }, {} as Record<string, ReadingRecord[]>);
  }

  const groupedReadings = groupReadingsByDate(state.readings);

  return (
    <List
      isLoading={state.loading}
      searchBarPlaceholder="Search consciousness readings..."
      actions={
        <ActionPanel>
          <Action
            title="Refresh History"
            onAction={loadReadingHistory}
            icon={Icon.ArrowClockwise}
            shortcut={{ modifiers: ["cmd"], key: "r" }}
          />
          <Action
            title="Refresh Statistics"
            onAction={refreshStatistics}
            icon={Icon.BarChart}
            shortcut={{ modifiers: ["cmd", "shift"], key: "r" }}
          />
          <Action
            title="View Statistics"
            onAction={() => push(<StatisticsView statistics={state.statistics} />)}
            icon={Icon.BarChart}
            shortcut={{ modifiers: ["cmd"], key: "s" }}
          />
        </ActionPanel>
      }
    >
      {/* Statistics Summary */}
      {state.statistics && (
        <List.Section title="📊 Consciousness Journey Summary">
          <List.Item
            title={`${state.statistics.totalReadings} Total Readings`}
            subtitle={`${state.statistics.streakDays} day streak • ${(state.statistics.successRate * 100).toFixed(1)}% success rate`}
            icon="📈"
            accessories={[
              { text: `Avg: ${state.statistics.averageExecutionTime}ms` },
              { icon: { source: Icon.Circle, tintColor: Color.Green } }
            ]}
            actions={
              <ActionPanel>
                <Action
                  title="View Detailed Statistics"
                  onAction={() => push(<StatisticsView statistics={state.statistics} />)}
                  icon={Icon.BarChart}
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}

      {/* Time Range Filter */}
      <List.Section title="⏰ Time Range">
        {["7d", "30d", "90d", "1y"].map((range) => (
          <List.Item
            key={range}
            title={`Last ${range === "7d" ? "7 Days" : range === "30d" ? "30 Days" : range === "90d" ? "90 Days" : "Year"}`}
            icon={state.timeRange === range ? Icon.CheckCircle : Icon.Circle}
            accessories={[
              { icon: { source: Icon.Circle, tintColor: state.timeRange === range ? Color.Green : Color.SecondaryText } }
            ]}
            actions={
              <ActionPanel>
                <Action
                  title={`Load ${range} History`}
                  onAction={() => loadReadingHistory(range)}
                  icon={Icon.Calendar}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>

      {/* Reading History by Date */}
      {Object.entries(groupedReadings).map(([date, readings]) => (
        <List.Section key={date} title={`📅 ${date}`}>
          {readings.map((reading) => (
            <List.Item
              key={reading.id}
              title={getEngineDisplayName(reading.engineName)}
              subtitle={formatReadingSummary(reading)}
              icon={getEngineIcon(reading.engineName)}
              accessories={[
                { text: `${reading.metadata.executionTime}ms` },
                { text: new Date(reading.metadata.timestamp).toLocaleTimeString() }
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title="View Reading Details"
                    onAction={() => push(<ReadingDetailView reading={reading} />)}
                    icon={Icon.Eye}
                  />
                  <Action.CopyToClipboard
                    title="Copy Reading Result"
                    content={JSON.stringify(reading.result, null, 2)}
                    shortcut={{ modifiers: ["cmd"], key: "c" }}
                  />
                  <Action
                    title="Repeat Calculation"
                    onAction={async () => {
                      await showToast({
                        style: Toast.Style.Animated,
                        title: "Repeating Calculation...",
                        message: `Running ${reading.engineName} again`
                      });
                      // TODO: Implement repeat calculation
                    }}
                    icon={Icon.Repeat}
                    shortcut={{ modifiers: ["cmd"], key: "t" }}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      ))}

      {/* Empty State */}
      {!state.loading && state.readings.length === 0 && (
        <List.Section title="🌟 Start Your Consciousness Journey">
          <List.Item
            title="No readings found"
            subtitle="Run your first consciousness engine calculation to begin tracking your spiritual journey"
            icon="🚀"
            actions={
              <ActionPanel>
                <Action
                  title="Open Engine Dashboard"
                  onAction={() => push(<div>Engine Dashboard</div>)} // TODO: Import actual dashboard
                  icon="⚔️"
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}
    </List>
  );
}

/**
 * Statistics Detail View
 */
function StatisticsView({ statistics }: { statistics: UsageStatistics | null }) {
  if (!statistics) {
    return <Detail markdown="# No Statistics Available" />;
  }

  const markdown = `
# 📊 Consciousness Journey Statistics

## 🎯 Overview
- **Total Readings**: ${statistics.totalReadings}
- **Success Rate**: ${(statistics.successRate * 100).toFixed(1)}%
- **Average Execution Time**: ${statistics.averageExecutionTime}ms
- **Current Streak**: ${statistics.streakDays} days
- **Most Active Day**: ${statistics.mostActiveDay}

## ⚔️ Engine Usage Breakdown
${Object.entries(statistics.engineBreakdown)
  .sort(([,a], [,b]) => b - a)
  .map(([engine, count]) => `- **${engine}**: ${count} readings`)
  .join('\n')}

## 🕐 Peak Usage Hours
${statistics.peakUsageHours.map(hour => `- ${hour}:00`).join('\n')}

## 🌟 Favorite Engines
${statistics.favoriteEngines.map((engine, index) => `${index + 1}. ${engine}`).join('\n')}

*Your consciousness exploration journey continues to evolve...*
  `;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard
            title="Copy Statistics"
            content={markdown}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Reading Detail View
 */
function ReadingDetailView({ reading }: { reading: ReadingRecord }) {
  const markdown = `
# ${reading.engineName.toUpperCase()} Reading Details

**Date**: ${new Date(reading.metadata.timestamp).toLocaleString()}
**Execution Time**: ${reading.metadata.executionTime}ms
**Source**: ${reading.metadata.source}
**Version**: ${reading.metadata.version}

## Input Parameters
\`\`\`json
${JSON.stringify(reading.inputParameters, null, 2)}
\`\`\`

## Result
\`\`\`json
${JSON.stringify(reading.result, null, 2)}
\`\`\`
  `;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard
            title="Copy Reading"
            content={markdown}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Main reading history dashboard wrapped with error boundary
 */
export default function ReadingHistoryDashboard() {
  return (
    <SpiritualErrorBoundary
      onError={(error, errorInfo) => {
        console.error("Reading History error:", error, errorInfo);
        showToast({
          style: Toast.Style.Failure,
          title: "Reading History Error",
          message: "Reading history dashboard encountered an error"
        });
      }}
      maxRetries={3}
    >
      <ReadingHistoryDashboardComponent />
    </SpiritualErrorBoundary>
  );
}
