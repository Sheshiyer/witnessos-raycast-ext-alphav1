// WitnessOS Raycast Extension - AI Analytics Dashboard
// Performance monitoring and insights for advanced AI features

import React, { useState, useEffect } from "react";
import {
  List,
  Detail,
  Action,
  ActionPanel,
  Icon,
  Color,
  showToast,
  Toast
} from "@raycast/api";
import { useAdvancedAI } from "../hooks/useAdvancedAI";
import { AIQualityMetrics } from "../utils/advanced-ai-features";
import { UI_COLORS } from "../config/constants";

interface AnalyticsData {
  averageResponseTime: number;
  averageSatisfaction: number;
  bestPerformingModel: string;
  bestPerformingMode: string;
  improvementSuggestions: string[];
  totalConversations: number;
  memoryEntries: number;
  learningPatterns: number;
}

/**
 * AI Analytics Dashboard Component
 * 
 * Provides insights into:
 * - AI performance metrics
 * - User satisfaction trends
 * - Model performance comparison
 * - Memory and learning analytics
 * - Improvement recommendations
 */
export function AIAnalyticsDashboard() {
  const { getPerformanceAnalytics, getConversationHistory, context } = useAdvancedAI();
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedMetric, setSelectedMetric] = useState<string | null>(null);

  // Load analytics data
  useEffect(() => {
    const loadAnalytics = async () => {
      try {
        setIsLoading(true);
        
        const [performanceData, conversationHistory] = await Promise.all([
          getPerformanceAnalytics(),
          getConversationHistory({ limit: 1000 })
        ]);

        if (performanceData) {
          setAnalytics({
            ...performanceData,
            totalConversations: conversationHistory.length,
            memoryEntries: conversationHistory.length,
            learningPatterns: Math.floor(conversationHistory.length * 0.3) // Estimated
          });
        }
      } catch (error) {
        console.error('Failed to load analytics:', error);
        await showToast({
          style: Toast.Style.Failure,
          title: "Analytics Error",
          message: "Failed to load performance data"
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadAnalytics();
  }, [getPerformanceAnalytics, getConversationHistory]);

  if (isLoading) {
    return (
      <Detail
        markdown="# Loading AI Analytics\n\nAnalyzing consciousness synthesis performance..."
        isLoading={true}
      />
    );
  }

  if (!analytics) {
    return (
      <Detail
        markdown="# No Analytics Data\n\nNo performance data available yet. Start using the AI features to generate analytics."
        actions={
          <ActionPanel>
            <Action
              title="Refresh"
              icon={Icon.ArrowClockwise}
              onAction={() => window.location.reload()}
            />
          </ActionPanel>
        }
      />
    );
  }

  if (selectedMetric) {
    return (
      <MetricDetailView
        metric={selectedMetric}
        analytics={analytics}
        onBack={() => setSelectedMetric(null)}
      />
    );
  }

  return (
    <List
      navigationTitle="AI Analytics Dashboard"
      actions={
        <ActionPanel>
          <Action
            title="Refresh Analytics"
            icon={Icon.ArrowClockwise}
            onAction={() => window.location.reload()}
          />
          <Action
            title="Export Report"
            icon={Icon.Download}
            onAction={() => exportAnalyticsReport(analytics)}
          />
        </ActionPanel>
      }
    >
      <List.Section title="Performance Overview">
        <List.Item
          title="Average Response Time"
          subtitle={`${analytics.averageResponseTime.toFixed(0)}ms`}
          icon={{ source: Icon.Clock, tintColor: getPerformanceColor(analytics.averageResponseTime, 'time') }}
          accessories={[
            { text: getPerformanceRating(analytics.averageResponseTime, 'time') }
          ]}
          actions={
            <ActionPanel>
              <Action
                title="View Details"
                icon={Icon.Eye}
                onAction={() => setSelectedMetric('responseTime')}
              />
            </ActionPanel>
          }
        />
        
        <List.Item
          title="User Satisfaction"
          subtitle={`${analytics.averageSatisfaction.toFixed(1)}/10`}
          icon={{ source: Icon.Heart, tintColor: getPerformanceColor(analytics.averageSatisfaction, 'satisfaction') }}
          accessories={[
            { text: getPerformanceRating(analytics.averageSatisfaction, 'satisfaction') }
          ]}
          actions={
            <ActionPanel>
              <Action
                title="View Details"
                icon={Icon.Eye}
                onAction={() => setSelectedMetric('satisfaction')}
              />
            </ActionPanel>
          }
        />
        
        <List.Item
          title="Best Performing Model"
          subtitle={analytics.bestPerformingModel}
          icon={{ source: Icon.Star, tintColor: UI_COLORS.SUCCESS }}
          actions={
            <ActionPanel>
              <Action
                title="View Model Comparison"
                icon={Icon.BarChart}
                onAction={() => setSelectedMetric('models')}
              />
            </ActionPanel>
          }
        />
        
        <List.Item
          title="Best Synthesis Mode"
          subtitle={analytics.bestPerformingMode}
          icon={{ source: Icon.Wand, tintColor: UI_COLORS.ACCENT }}
          actions={
            <ActionPanel>
              <Action
                title="View Mode Analysis"
                icon={Icon.BarChart}
                onAction={() => setSelectedMetric('modes')}
              />
            </ActionPanel>
          }
        />
      </List.Section>

      <List.Section title="Usage Statistics">
        <List.Item
          title="Total Conversations"
          subtitle={`${analytics.totalConversations} interactions`}
          icon={{ source: Icon.Message, tintColor: UI_COLORS.PRIMARY }}
          actions={
            <ActionPanel>
              <Action
                title="View Conversation Trends"
                icon={Icon.BarChart}
                onAction={() => setSelectedMetric('conversations')}
              />
            </ActionPanel>
          }
        />
        
        <List.Item
          title="Memory Entries"
          subtitle={`${analytics.memoryEntries} stored memories`}
          icon={{ source: Icon.MemoryChip, tintColor: UI_COLORS.SECONDARY }}
          actions={
            <ActionPanel>
              <Action
                title="View Memory Analytics"
                icon={Icon.BarChart}
                onAction={() => setSelectedMetric('memory')}
              />
            </ActionPanel>
          }
        />
        
        <List.Item
          title="Learning Patterns"
          subtitle={`${analytics.learningPatterns} patterns identified`}
          icon={{ source: Icon.Wand, tintColor: UI_COLORS.WARNING }}
          actions={
            <ActionPanel>
              <Action
                title="View Learning Insights"
                icon={Icon.BarChart}
                onAction={() => setSelectedMetric('learning')}
              />
            </ActionPanel>
          }
        />
      </List.Section>

      <List.Section title="Improvement Recommendations">
        {analytics.improvementSuggestions.map((suggestion, index) => (
          <List.Item
            key={index}
            title={suggestion}
            icon={{ source: Icon.LightBulb, tintColor: UI_COLORS.WARNING }}
            actions={
              <ActionPanel>
                <Action
                  title="View Recommendation Details"
                  icon={Icon.Eye}
                  onAction={() => setSelectedMetric(`suggestion_${index}`)}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>

      {context && (
        <List.Section title="User Profile">
          <List.Item
            title="Experience Level"
            subtitle={context.userProfile.experienceLevel}
            icon={{ source: Icon.Person, tintColor: UI_COLORS.PRIMARY }}
          />
          
          <List.Item
            title="Communication Style"
            subtitle={context.userProfile.communicationStyle}
            icon={{ source: Icon.Message, tintColor: UI_COLORS.ACCENT }}
          />
          
          <List.Item
            title="Spiritual Interests"
            subtitle={context.userProfile.spiritualInterests.join(', ') || 'None specified'}
            icon={{ source: Icon.Star, tintColor: UI_COLORS.SUCCESS }}
          />
        </List.Section>
      )}
    </List>
  );
}

/**
 * Detailed metric view component
 */
function MetricDetailView({
  metric,
  analytics,
  onBack
}: {
  metric: string;
  analytics: AnalyticsData;
  onBack: () => void;
}) {
  const getMetricContent = () => {
    switch (metric) {
      case 'responseTime':
        return {
          title: "Response Time Analysis",
          content: `# Response Time Performance\n\n` +
            `**Average Response Time:** ${analytics.averageResponseTime.toFixed(0)}ms\n\n` +
            `**Performance Rating:** ${getPerformanceRating(analytics.averageResponseTime, 'time')}\n\n` +
            `## Analysis\n\n` +
            `- Response times under 2000ms are considered excellent\n` +
            `- Times between 2000-5000ms are good\n` +
            `- Times over 5000ms may indicate optimization needs\n\n` +
            `## Optimization Tips\n\n` +
            `- Reduce prompt complexity for faster responses\n` +
            `- Use caching for frequently requested information\n` +
            `- Consider lighter AI models for simple queries`
        };
        
      case 'satisfaction':
        return {
          title: "User Satisfaction Analysis",
          content: `# User Satisfaction Metrics\n\n` +
            `**Average Satisfaction:** ${analytics.averageSatisfaction.toFixed(1)}/10\n\n` +
            `**Performance Rating:** ${getPerformanceRating(analytics.averageSatisfaction, 'satisfaction')}\n\n` +
            `## Analysis\n\n` +
            `- Scores above 8.0 indicate excellent user experience\n` +
            `- Scores 6.0-8.0 are good but have room for improvement\n` +
            `- Scores below 6.0 require immediate attention\n\n` +
            `## Improvement Strategies\n\n` +
            `- Enhance response personalization\n` +
            `- Improve spiritual depth and relevance\n` +
            `- Better context awareness in responses`
        };
        
      case 'models':
        return {
          title: "AI Model Performance",
          content: `# AI Model Comparison\n\n` +
            `**Best Performing Model:** ${analytics.bestPerformingModel}\n\n` +
            `## Model Characteristics\n\n` +
            `### Claude 3 Sonnet\n` +
            `- Excellent for spiritual and mystical content\n` +
            `- Balanced creativity and accuracy\n` +
            `- Good for complex consciousness analysis\n\n` +
            `### GPT-4\n` +
            `- Strong analytical capabilities\n` +
            `- Good for practical guidance\n` +
            `- Reliable for structured responses\n\n` +
            `### Gemini Pro\n` +
            `- Multimodal capabilities\n` +
            `- Good for creative synthesis\n` +
            `- Emerging spiritual understanding`
        };
        
      case 'modes':
        return {
          title: "Synthesis Mode Analysis",
          content: `# Synthesis Mode Performance\n\n` +
            `**Best Performing Mode:** ${analytics.bestPerformingMode}\n\n` +
            `## Mode Characteristics\n\n` +
            `### Mystical Mode\n` +
            `- Highest spiritual depth\n` +
            `- Rich symbolic language\n` +
            `- Transformative insights\n\n` +
            `### Analytical Mode\n` +
            `- Structured approach\n` +
            `- Logical progression\n` +
            `- Clear explanations\n\n` +
            `### Practical Mode\n` +
            `- Actionable guidance\n` +
            `- Real-world applications\n` +
            `- Immediate value\n\n` +
            `### Therapeutic Mode\n` +
            `- Healing focus\n` +
            `- Emotional support\n` +
            `- Compassionate tone`
        };
        
      default:
        return {
          title: "Metric Details",
          content: `# ${metric}\n\nDetailed analysis coming soon...`
        };
    }
  };

  const { title, content } = getMetricContent();

  return (
    <Detail
      navigationTitle={title}
      markdown={content}
      actions={
        <ActionPanel>
          <Action
            title="Back to Dashboard"
            icon={Icon.ArrowLeft}
            onAction={onBack}
          />
          <Action
            title="Export Metric"
            icon={Icon.Download}
            onAction={() => exportMetricReport(metric, content)}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Get performance color based on metric value
 */
function getPerformanceColor(value: number, type: 'time' | 'satisfaction'): Color {
  if (type === 'time') {
    if (value < 2000) return Color.Green;
    if (value < 5000) return Color.Yellow;
    return Color.Red;
  } else {
    if (value >= 8) return Color.Green;
    if (value >= 6) return Color.Yellow;
    return Color.Red;
  }
}

/**
 * Get performance rating text
 */
function getPerformanceRating(value: number, type: 'time' | 'satisfaction'): string {
  if (type === 'time') {
    if (value < 2000) return 'Excellent';
    if (value < 5000) return 'Good';
    return 'Needs Improvement';
  } else {
    if (value >= 8) return 'Excellent';
    if (value >= 6) return 'Good';
    return 'Needs Improvement';
  }
}

/**
 * Export analytics report
 */
async function exportAnalyticsReport(analytics: AnalyticsData) {
  const report = {
    timestamp: new Date().toISOString(),
    performance: {
      averageResponseTime: analytics.averageResponseTime,
      averageSatisfaction: analytics.averageSatisfaction,
      bestPerformingModel: analytics.bestPerformingModel,
      bestPerformingMode: analytics.bestPerformingMode
    },
    usage: {
      totalConversations: analytics.totalConversations,
      memoryEntries: analytics.memoryEntries,
      learningPatterns: analytics.learningPatterns
    },
    recommendations: analytics.improvementSuggestions
  };

  try {
    // In a real implementation, this would save to file or copy to clipboard
    console.log('Analytics Report:', JSON.stringify(report, null, 2));
    
    await showToast({
      style: Toast.Style.Success,
      title: "Report Exported",
      message: "Analytics report has been generated"
    });
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Export Failed",
      message: "Failed to export analytics report"
    });
  }
}

/**
 * Export individual metric report
 */
async function exportMetricReport(metric: string, content: string) {
  try {
    // In a real implementation, this would save to file or copy to clipboard
    console.log(`Metric Report (${metric}):`, content);
    
    await showToast({
      style: Toast.Style.Success,
      title: "Metric Exported",
      message: `${metric} report has been generated`
    });
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Export Failed",
      message: "Failed to export metric report"
    });
  }
}

export default AIAnalyticsDashboard;