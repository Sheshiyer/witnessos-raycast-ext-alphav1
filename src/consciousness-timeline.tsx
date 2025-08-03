/**
 * Consciousness Timeline - WitnessOS Raycast Extension
 * Visual timeline of spiritual growth and consciousness evolution
 */

import { List, ActionPanel, Action, Icon, Color, showToast, Toast, Detail, useNavigation } from "@raycast/api";
import { useState, useEffect } from "react";
import { getReadingHistory, getUserActivityStats } from "../reading-storage";
import type { ReadingRecord } from "../reading-storage";
import { SpiritualErrorBoundary } from "./components/ErrorBoundary";

interface TimelineEvent {
  id: string;
  date: string;
  type: "reading" | "milestone" | "insight" | "pattern";
  title: string;
  description: string;
  engine?: string;
  significance: "low" | "medium" | "high";
  icon: string;
  color: Color;
  data?: any;
}

interface TimelineState {
  events: TimelineEvent[];
  loading: boolean;
  error: string | null;
  timeRange: string;
}

function ConsciousnessTimelineComponent() {
  const [state, setState] = useState<TimelineState>({
    events: [],
    loading: true,
    error: null,
    timeRange: "90d"
  });

  const { push } = useNavigation();

  /**
   * Load timeline data
   */
  async function loadTimeline(timeRange: string = "90d") {
    setState(prev => ({ ...prev, loading: true, error: null, timeRange }));

    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "Loading Consciousness Timeline...",
        message: "Mapping your spiritual journey"
      });

      const [readings, activityStats] = await Promise.all([
        getReadingHistory({ 
          limit: 200, 
          timeRange, 
          includeMetadata: true 
        }),
        getUserActivityStats(timeRange)
      ]);

      // Convert readings to timeline events
      const events = await generateTimelineEvents(readings, activityStats);

      setState(prev => ({
        ...prev,
        events,
        loading: false
      }));

      await showToast({
        style: Toast.Style.Success,
        title: "Timeline Loaded",
        message: `Found ${events.length} consciousness events`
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
        title: "Timeline Loading Failed",
        message: errorMessage
      });
    }
  }

  /**
   * Generate timeline events from readings and activity
   */
  async function generateTimelineEvents(readings: ReadingRecord[], activityStats: any): Promise<TimelineEvent[]> {
    const events: TimelineEvent[] = [];

    // Add reading events
    readings.forEach((reading, index) => {
      const event: TimelineEvent = {
        id: reading.id || `reading_${index}`,
        date: reading.metadata.timestamp,
        type: "reading",
        title: getEngineDisplayName(reading.engineName),
        description: generateReadingDescription(reading),
        engine: reading.engineName,
        significance: determineSignificance(reading),
        icon: getEngineIcon(reading.engineName),
        color: getEngineColor(reading.engineName),
        data: reading
      };
      events.push(event);
    });

    // Add milestone events
    const milestones = generateMilestones(readings, activityStats);
    events.push(...milestones);

    // Add pattern insights
    const patterns = generatePatternInsights(readings);
    events.push(...patterns);

    // Sort by date (newest first)
    return events.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  /**
   * Generate milestone events
   */
  function generateMilestones(readings: ReadingRecord[], activityStats: any): TimelineEvent[] {
    const milestones: TimelineEvent[] = [];

    // First reading milestone
    if (readings.length > 0) {
      const firstReading = readings[readings.length - 1];
      milestones.push({
        id: "first_reading",
        date: firstReading.metadata.timestamp,
        type: "milestone",
        title: "🌱 Consciousness Journey Begins",
        description: "Started exploring spiritual consciousness through digital divination",
        significance: "high",
        icon: "🌱",
        color: Color.Green
      });
    }

    // Reading count milestones
    const totalReadings = readings.length;
    if (totalReadings >= 10) {
      milestones.push({
        id: "milestone_10",
        date: readings[readings.length - 10]?.metadata.timestamp || new Date().toISOString(),
        type: "milestone", 
        title: "🎯 Dedicated Seeker",
        description: "Completed 10 consciousness readings - showing commitment to spiritual growth",
        significance: "medium",
        icon: "🎯",
        color: Color.Blue
      });
    }

    if (totalReadings >= 50) {
      milestones.push({
        id: "milestone_50",
        date: readings[readings.length - 50]?.metadata.timestamp || new Date().toISOString(),
        type: "milestone",
        title: "🏆 Consciousness Explorer",
        description: "Reached 50 readings - deep commitment to understanding the self",
        significance: "high",
        icon: "🏆",
        color: Color.Orange
      });
    }

    return milestones;
  }

  /**
   * Generate pattern insight events
   */
  function generatePatternInsights(readings: ReadingRecord[]): TimelineEvent[] {
    const insights: TimelineEvent[] = [];

    // Engine preference patterns
    const engineCounts = readings.reduce((acc, reading) => {
      acc[reading.engineName] = (acc[reading.engineName] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const favoriteEngine = Object.entries(engineCounts)
      .sort(([,a], [,b]) => b - a)[0];

    if (favoriteEngine && favoriteEngine[1] >= 5) {
      insights.push({
        id: "pattern_favorite_engine",
        date: new Date().toISOString(),
        type: "pattern",
        title: "🔍 Spiritual Affinity Discovered",
        description: `Strong resonance with ${getEngineDisplayName(favoriteEngine[0])} - ${favoriteEngine[1]} readings`,
        significance: "medium",
        icon: "🔍",
        color: Color.Purple
      });
    }

    // Consistency patterns
    const recentReadings = readings.slice(0, 7);
    if (recentReadings.length >= 5) {
      insights.push({
        id: "pattern_consistency",
        date: new Date().toISOString(),
        type: "pattern",
        title: "⚡ Spiritual Momentum",
        description: "Consistent practice detected - spiritual discipline is strengthening",
        significance: "high",
        icon: "⚡",
        color: Color.Yellow
      });
    }

    return insights;
  }

  /**
   * Get engine display name
   */
  function getEngineDisplayName(engineName: string): string {
    const names: Record<string, string> = {
      numerology: "Kazuhana (数花)",
      biorhythm: "Seimei no Nami (生命の波)",
      human_design: "Tamashii no Sekkei (魂の設計)",
      tarot: "Mirai no Kagami (未来の鏡)",
      iching: "Kodai no Koe (古代の声)"
    };
    return names[engineName] || engineName;
  }

  /**
   * Get engine icon
   */
  function getEngineIcon(engineName: string): string {
    const icons: Record<string, string> = {
      numerology: "🌸",
      biorhythm: "🌊",
      human_design: "🎯", 
      tarot: "🔮",
      iching: "☯️"
    };
    return icons[engineName] || "⚔️";
  }

  /**
   * Get engine color
   */
  function getEngineColor(engineName: string): Color {
    const colors: Record<string, Color> = {
      numerology: Color.Blue,
      biorhythm: Color.Green,
      human_design: Color.Red,
      tarot: Color.Purple,
      iching: Color.Orange
    };
    return colors[engineName] || Color.SecondaryText;
  }

  /**
   * Generate reading description
   */
  function generateReadingDescription(reading: ReadingRecord): string {
    const engine = reading.engineName;
    const time = new Date(reading.metadata.timestamp).toLocaleTimeString();
    
    if (engine === "numerology" && reading.result?.data?.life_path) {
      return `Life Path ${reading.result.data.life_path} exploration at ${time}`;
    } else if (engine === "biorhythm" && reading.result?.data?.physical) {
      return `Energy cycles analysis - Physical: ${reading.result.data.physical}% at ${time}`;
    } else if (engine === "tarot" && reading.result?.data?.cards) {
      const cardCount = reading.result.data.cards.length;
      return `${cardCount}-card reading for spiritual guidance at ${time}`;
    }
    
    return `${engine} consciousness reading at ${time}`;
  }

  /**
   * Determine event significance
   */
  function determineSignificance(reading: ReadingRecord): "low" | "medium" | "high" {
    // High significance for first readings of each engine
    // Medium for regular readings
    // Low for repeated recent readings
    return "medium"; // Simplified for now
  }

  /**
   * Format event date for display
   */
  function formatEventDate(timestamp: string): string {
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
   * Group events by date
   */
  function groupEventsByDate(events: TimelineEvent[]): Record<string, TimelineEvent[]> {
    return events.reduce((groups, event) => {
      const date = formatEventDate(event.date);
      if (!groups[date]) groups[date] = [];
      groups[date].push(event);
      return groups;
    }, {} as Record<string, TimelineEvent[]>);
  }

  /**
   * Load data on component mount
   */
  useEffect(() => {
    loadTimeline();
  }, []);

  const groupedEvents = groupEventsByDate(state.events);

  return (
    <List
      isLoading={state.loading}
      searchBarPlaceholder="Search consciousness timeline..."
      actions={
        <ActionPanel>
          <Action
            title="Refresh Timeline"
            onAction={() => loadTimeline(state.timeRange)}
            icon={Icon.ArrowClockwise}
            shortcut={{ modifiers: ["cmd"], key: "r" }}
          />
        </ActionPanel>
      }
    >
      {/* Timeline Header */}
      <List.Section title="🌟 Consciousness Evolution Timeline">
        <List.Item
          title="Your Spiritual Journey"
          subtitle={`${state.events.length} consciousness events tracked`}
          icon="🗓️"
          accessories={[
            { text: `Last ${state.timeRange}` },
            { icon: { source: Icon.Circle, tintColor: Color.Green } }
          ]}
        />
      </List.Section>

      {/* Timeline Events by Date */}
      {Object.entries(groupedEvents).map(([date, events]) => (
        <List.Section key={date} title={`📅 ${date}`}>
          {events.map((event) => (
            <List.Item
              key={event.id}
              title={event.title}
              subtitle={event.description}
              icon={event.icon}
              accessories={[
                { 
                  text: event.type.toUpperCase(),
                  icon: { 
                    source: Icon.Circle, 
                    tintColor: event.significance === "high" ? Color.Red : 
                              event.significance === "medium" ? Color.Orange : Color.SecondaryText 
                  }
                },
                { text: new Date(event.date).toLocaleTimeString() }
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title="View Event Details"
                    onAction={() => push(<EventDetailView event={event} />)}
                    icon={Icon.Eye}
                  />
                  {event.data && (
                    <Action
                      title="View Reading Data"
                      onAction={() => push(<ReadingDetailView reading={event.data} />)}
                      icon={Icon.Document}
                    />
                  )}
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      ))}

      {/* Empty State */}
      {!state.loading && state.events.length === 0 && (
        <List.Section title="🌱 Begin Your Journey">
          <List.Item
            title="No timeline events found"
            subtitle="Start using consciousness engines to track your spiritual evolution"
            icon="🚀"
          />
        </List.Section>
      )}
    </List>
  );
}

/**
 * Event Detail View
 */
function EventDetailView({ event }: { event: TimelineEvent }) {
  const markdown = `
# ${event.icon} ${event.title}

**Date**: ${new Date(event.date).toLocaleString()}
**Type**: ${event.type.toUpperCase()}
**Significance**: ${event.significance.toUpperCase()}

## Description
${event.description}

${event.engine ? `**Engine**: ${event.engine}` : ''}

*Part of your consciousness evolution timeline*
  `;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard
            title="Copy Event"
            content={markdown}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Reading Detail View (reused from history dashboard)
 */
function ReadingDetailView({ reading }: { reading: ReadingRecord }) {
  const markdown = `
# ${reading.engineName.toUpperCase()} Reading

**Date**: ${new Date(reading.metadata.timestamp).toLocaleString()}
**Execution Time**: ${reading.metadata.executionTime}ms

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
 * Main consciousness timeline wrapped with error boundary
 */
export default function ConsciousnessTimeline() {
  return (
    <SpiritualErrorBoundary
      onError={(error, errorInfo) => {
        console.error("Timeline error:", error, errorInfo);
        showToast({
          style: Toast.Style.Failure,
          title: "Timeline Error",
          message: "Consciousness timeline encountered an error"
        });
      }}
      maxRetries={3}
    >
      <ConsciousnessTimelineComponent />
    </SpiritualErrorBoundary>
  );
}
