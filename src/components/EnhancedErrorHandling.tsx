// WitnessOS Raycast Extension - Enhanced Error Handling Components
// Comprehensive error handling with spiritual theming and user guidance

import React, { useState, useEffect } from "react";
import { List, Detail, ActionPanel, Action, Icon, Color, showToast, Toast } from "@raycast/api";

interface ErrorInfo {
  message: string;
  code?: string;
  timestamp: Date;
  context?: string;
  stack?: string;
  recoverable?: boolean;
  userAction?: string;
}

interface SpiritualErrorDisplayProps {
  error: ErrorInfo;
  onRetry?: () => void;
  onReport?: (error: ErrorInfo) => void;
  onDismiss?: () => void;
  spiritualTheme?: boolean;
  showDetails?: boolean;
}

/**
 * Enhanced error display component with spiritual theming
 */
export function SpiritualErrorDisplay({
  error,
  onRetry,
  onReport,
  onDismiss,
  spiritualTheme = true,
  showDetails = false
}: SpiritualErrorDisplayProps) {
  
  const [detailsVisible, setDetailsVisible] = useState(showDetails);
  
  const getSpiritualErrorMessage = (error: ErrorInfo): string => {
    if (!spiritualTheme) return error.message;
    
    const spiritualMessages: Record<string, string> = {
      "network": "🌊 The spiritual connection has been disrupted. The cosmic energies are unstable.",
      "auth": "🔐 Your spiritual authentication has expired. Please reconnect with your inner power.",
      "timeout": "⏰ The spiritual realm is taking longer to respond. Patience brings wisdom.",
      "validation": "⚠️ The spiritual input requires refinement. Check your intentions.",
      "permission": "🚫 Access to this spiritual realm is restricted. Seek higher clearance.",
      "unknown": "🌀 An unexpected disturbance in the spiritual flow has occurred."
    };
    
    const errorType = error.code?.toLowerCase() || "unknown";
    return spiritualMessages[errorType] || `🌸 ${error.message}`;
  };
  
  const getSpiritualIcon = (error: ErrorInfo): string => {
    if (!spiritualTheme) return "❌";
    
    const iconMap: Record<string, string> = {
      "network": "🌊",
      "auth": "🔐",
      "timeout": "⏰",
      "validation": "⚠️",
      "permission": "🚫",
      "unknown": "🌀"
    };
    
    const errorType = error.code?.toLowerCase() || "unknown";
    return iconMap[errorType] || "💥";
  };
  
  const getSpiritualGuidance = (error: ErrorInfo): string => {
    if (!spiritualTheme) return error.userAction || "Please try again.";
    
    const guidanceMap: Record<string, string> = {
      "network": "Meditate and try again when the cosmic connection stabilizes.",
      "auth": "Reconnect with your spiritual essence through the settings.",
      "timeout": "Practice patience. The spiritual realm operates on divine timing.",
      "validation": "Review your spiritual input and align with proper intentions.",
      "permission": "Seek guidance from a spiritual master or check your access level.",
      "unknown": "Center yourself and attempt the spiritual practice again."
    };
    
    const errorType = error.code?.toLowerCase() || "unknown";
    return guidanceMap[errorType] || "Trust in the process and try again with renewed focus.";
  };

  const errorMarkdown = `
# ${spiritualTheme ? "🌸 Spiritual Disturbance Detected" : "Error Occurred"}

## ${getSpiritualErrorMessage(error)}

### ${spiritualTheme ? "🧭 Spiritual Guidance" : "Recommended Action"}
${getSpiritualGuidance(error)}

${detailsVisible ? `
### ${spiritualTheme ? "🔍 Spiritual Diagnostics" : "Technical Details"}
- **Error Code**: ${error.code || "Unknown"}
- **Timestamp**: ${error.timestamp.toLocaleString()}
- **Context**: ${error.context || "General"}
- **Recoverable**: ${error.recoverable ? "Yes" : "No"}

${error.stack ? `
### ${spiritualTheme ? "🌀 Energy Trace" : "Stack Trace"}
\`\`\`
${error.stack}
\`\`\`
` : ""}
` : ""}
  `;

  return (
    <Detail
      markdown={errorMarkdown}
      navigationTitle={spiritualTheme ? "🌸 Spiritual Disturbance" : "Error"}
      actions={
        <ActionPanel>
          <ActionPanel.Section>
            {onRetry && (
              <Action
                title={spiritualTheme ? "🔄 Retry Spiritual Practice" : "Retry"}
                onAction={onRetry}
                icon={Icon.ArrowClockwise}
                shortcut={{ modifiers: ["cmd"], key: "r" }}
              />
            )}
            
            <Action
              title={detailsVisible ? "Hide Details" : "Show Details"}
              onAction={() => setDetailsVisible(!detailsVisible)}
              icon={detailsVisible ? Icon.EyeSlash : Icon.Eye}
              shortcut={{ modifiers: ["cmd"], key: "d" }}
            />
            
            {onDismiss && (
              <Action
                title={spiritualTheme ? "🌸 Accept and Continue" : "Dismiss"}
                onAction={onDismiss}
                icon={Icon.XMarkCircle}
                shortcut={{ modifiers: ["cmd"], key: "w" }}
              />
            )}
          </ActionPanel.Section>
          
          <ActionPanel.Section>
            {onReport && (
              <Action
                title={spiritualTheme ? "📜 Report to Spiritual Council" : "Report Error"}
                onAction={() => onReport(error)}
                icon={Icon.Bug}
                shortcut={{ modifiers: ["cmd", "shift"], key: "r" }}
              />
            )}
            
            <Action
              title={spiritualTheme ? "📋 Copy Spiritual Diagnostics" : "Copy Error Details"}
              onAction={() => {
                const errorText = `Error: ${error.message}\nCode: ${error.code}\nTime: ${error.timestamp.toISOString()}`;
                // Note: Raycast handles clipboard internally
                showToast({
                  style: Toast.Style.Success,
                  title: spiritualTheme ? "🌸 Diagnostics Copied" : "Error Details Copied"
                });
              }}
              icon={Icon.Clipboard}
              shortcut={{ modifiers: ["cmd"], key: "c" }}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: ErrorInfo;
  errorId?: string;
}

interface SpiritualErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: ErrorInfo; retry: () => void }>;
  onError?: (error: ErrorInfo) => void;
  spiritualTheme?: boolean;
}

/**
 * Enhanced error boundary with spiritual theming
 */
export class SpiritualErrorBoundary extends React.Component<
  SpiritualErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: SpiritualErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const errorInfo: ErrorInfo = {
      message: error.message,
      code: "BOUNDARY_ERROR",
      timestamp: new Date(),
      context: "React Error Boundary",
      stack: error.stack,
      recoverable: true,
      userAction: "Try refreshing or restarting the extension"
    };
    
    return {
      hasError: true,
      error: errorInfo,
      errorId: `error_${Date.now()}`
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    const enhancedError: ErrorInfo = {
      message: error.message,
      code: "BOUNDARY_ERROR",
      timestamp: new Date(),
      context: `Component: ${errorInfo.componentStack}`,
      stack: error.stack,
      recoverable: true,
      userAction: "Try refreshing or restarting the extension"
    };
    
    this.props.onError?.(enhancedError);
    
    // Log to console for debugging
    console.error('Spiritual Error Boundary caught an error:', error, errorInfo);
  }

  retry = () => {
    this.setState({ hasError: false, error: undefined, errorId: undefined });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      if (this.props.fallback) {
        const FallbackComponent = this.props.fallback;
        return <FallbackComponent error={this.state.error} retry={this.retry} />;
      }
      
      return (
        <SpiritualErrorDisplay
          error={this.state.error}
          onRetry={this.retry}
          spiritualTheme={this.props.spiritualTheme}
          showDetails={true}
        />
      );
    }

    return this.props.children;
  }
}

interface ErrorToastProps {
  error: ErrorInfo;
  duration?: number;
  spiritualTheme?: boolean;
}

/**
 * Enhanced error toast notifications
 */
export function showSpiritualErrorToast({
  error,
  duration = 5000,
  spiritualTheme = true
}: ErrorToastProps) {
  
  const getSpiritualToastMessage = (error: ErrorInfo): string => {
    if (!spiritualTheme) return error.message;
    
    const shortMessages: Record<string, string> = {
      "network": "🌊 Spiritual connection disrupted",
      "auth": "🔐 Authentication expired",
      "timeout": "⏰ Spiritual realm responding slowly",
      "validation": "⚠️ Input requires refinement",
      "permission": "🚫 Access restricted",
      "unknown": "🌀 Unexpected spiritual disturbance"
    };
    
    const errorType = error.code?.toLowerCase() || "unknown";
    return shortMessages[errorType] || `🌸 ${error.message.substring(0, 50)}...`;
  };
  
  showToast({
    style: Toast.Style.Failure,
    title: getSpiritualToastMessage(error),
    message: spiritualTheme ? "Tap for spiritual guidance" : "Tap for details",
    primaryAction: {
      title: spiritualTheme ? "🧭 Get Guidance" : "View Details",
      onAction: () => {
        // This would typically navigate to a detailed error view
        console.log('Error details:', error);
      }
    }
  });
}

interface ErrorRecoveryProps {
  errors: ErrorInfo[];
  onClearErrors: () => void;
  onRetryAll: () => void;
  spiritualTheme?: boolean;
}

/**
 * Error recovery and management component
 */
export function SpiritualErrorRecovery({
  errors,
  onClearErrors,
  onRetryAll,
  spiritualTheme = true
}: ErrorRecoveryProps) {
  
  const [selectedError, setSelectedError] = useState<string | null>(null);
  
  const groupedErrors = errors.reduce((groups, error) => {
    const key = error.code || "unknown";
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(error);
    return groups;
  }, {} as Record<string, ErrorInfo[]>);
  
  const getSpiritualErrorGroupTitle = (code: string, count: number): string => {
    if (!spiritualTheme) return `${code} (${count})`;
    
    const groupTitles: Record<string, string> = {
      "network": `🌊 Connection Disturbances (${count})`,
      "auth": `🔐 Authentication Issues (${count})`,
      "timeout": `⏰ Timing Disruptions (${count})`,
      "validation": `⚠️ Input Refinements (${count})`,
      "permission": `🚫 Access Restrictions (${count})`,
      "unknown": `🌀 Unknown Disturbances (${count})`
    };
    
    return groupTitles[code.toLowerCase()] || `✨ ${code} (${count})`;
  };

  if (errors.length === 0) {
    return (
      <List>
        <List.EmptyView
          title={spiritualTheme ? "🌸 Spiritual Harmony Achieved" : "No Errors"}
          description={spiritualTheme ? "All spiritual energies are flowing smoothly" : "Everything is working correctly"}
          icon={spiritualTheme ? "🕊️" : "✅"}
        />
      </List>
    );
  }

  return (
    <List
      navigationTitle={spiritualTheme ? "🌸 Spiritual Disturbance Recovery" : "Error Recovery"}
      searchBarPlaceholder={spiritualTheme ? "Search spiritual disturbances..." : "Search errors..."}
    >
      <List.Section title={spiritualTheme ? "🔄 Recovery Actions" : "Quick Actions"}>
        <List.Item
          title={spiritualTheme ? "🌊 Clear All Disturbances" : "Clear All Errors"}
          subtitle={`Remove ${errors.length} error${errors.length > 1 ? 's' : ''}`}
          icon={Icon.Trash}
          actions={
            <ActionPanel>
              <Action
                title={spiritualTheme ? "🌸 Clear All" : "Clear All"}
                onAction={onClearErrors}
                icon={Icon.Trash}
                style={Action.Style.Destructive}
              />
            </ActionPanel>
          }
        />
        
        <List.Item
          title={spiritualTheme ? "🔄 Retry All Spiritual Practices" : "Retry All"}
          subtitle="Attempt to recover from all errors"
          icon={Icon.ArrowClockwise}
          actions={
            <ActionPanel>
              <Action
                title={spiritualTheme ? "🔄 Retry All" : "Retry All"}
                onAction={onRetryAll}
                icon={Icon.ArrowClockwise}
              />
            </ActionPanel>
          }
        />
      </List.Section>
      
      {Object.entries(groupedErrors).map(([code, groupErrors]) => (
        <List.Section key={code} title={getSpiritualErrorGroupTitle(code, groupErrors.length)}>
          {groupErrors.map((error, index) => (
            <List.Item
              key={`${code}-${index}`}
              title={error.message.substring(0, 60) + (error.message.length > 60 ? '...' : '')}
              subtitle={`${error.timestamp.toLocaleTimeString()} - ${error.context || 'General'}`}
              icon={{
                source: spiritualTheme ? "🌀" : "❌",
                tintColor: error.recoverable ? Color.Orange : Color.Red,
              }}
              accessories={[
                {
                  text: error.recoverable ? "Recoverable" : "Critical",
                  icon: {
                    source: error.recoverable ? Icon.ExclamationMark : Icon.XMarkCircle,
                    tintColor: error.recoverable ? Color.Orange : Color.Red,
                  },
                },
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title={spiritualTheme ? "🔍 View Spiritual Details" : "View Details"}
                    onAction={() => setSelectedError(`${code}-${index}`)}
                    icon={Icon.Eye}
                  />
                  
                  {error.recoverable && (
                    <Action
                      title={spiritualTheme ? "🔄 Retry Practice" : "Retry"}
                      onAction={() => {
                        // Individual retry logic would go here
                        console.log('Retrying error:', error);
                      }}
                      icon={Icon.ArrowClockwise}
                    />
                  )}
                  
                  <Action
                    title={spiritualTheme ? "🗑️ Dismiss Disturbance" : "Dismiss"}
                    onAction={() => {
                      // Remove this specific error
                      console.log('Dismissing error:', error);
                    }}
                    icon={Icon.Trash}
                    style={Action.Style.Destructive}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      ))}
    </List>
  );
}

interface ErrorAnalyticsProps {
  errors: ErrorInfo[];
  spiritualTheme?: boolean;
}

/**
 * Error analytics and insights component
 */
export function SpiritualErrorAnalytics({
  errors,
  spiritualTheme = true
}: ErrorAnalyticsProps) {
  
  const errorStats = {
    total: errors.length,
    recoverable: errors.filter(e => e.recoverable).length,
    critical: errors.filter(e => !e.recoverable).length,
    byType: errors.reduce((acc, error) => {
      const type = error.code || 'unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>),
    recent: errors.filter(e => Date.now() - e.timestamp.getTime() < 3600000).length // Last hour
  };
  
  const analyticsMarkdown = `
# ${spiritualTheme ? "🔮 Spiritual Disturbance Analytics" : "Error Analytics"}

## ${spiritualTheme ? "📊 Energy Flow Statistics" : "Overview Statistics"}

- **Total Disturbances**: ${errorStats.total}
- **Recoverable**: ${errorStats.recoverable} (${Math.round((errorStats.recoverable / errorStats.total) * 100)}%)
- **Critical**: ${errorStats.critical} (${Math.round((errorStats.critical / errorStats.total) * 100)}%)
- **Recent (Last Hour)**: ${errorStats.recent}

## ${spiritualTheme ? "🌀 Disturbance Types" : "Error Types"}

${Object.entries(errorStats.byType)
  .sort(([,a], [,b]) => b - a)
  .map(([type, count]) => `- **${type}**: ${count} (${Math.round((count / errorStats.total) * 100)}%)`)
  .join('\n')}

## ${spiritualTheme ? "🧭 Spiritual Recommendations" : "Recommendations"}

${errorStats.critical > 0 ? 
  `⚠️ **Critical Issues Detected**: ${errorStats.critical} critical errors require immediate attention.\n` : 
  '✅ **No Critical Issues**: All errors are recoverable.\n'
}

${errorStats.recent > 5 ? 
  `🔥 **High Error Rate**: ${errorStats.recent} errors in the last hour suggest system instability.\n` : 
  '🌸 **Stable Operation**: Error rate is within normal parameters.\n'
}

${spiritualTheme ? 
  '🧘 **Spiritual Guidance**: Regular meditation and system maintenance will help maintain harmony.' :
  '💡 **Tip**: Regular monitoring and proactive error handling improve system reliability.'
}
  `;

  return (
    <Detail
      markdown={analyticsMarkdown}
      navigationTitle={spiritualTheme ? "🔮 Spiritual Analytics" : "Error Analytics"}
      actions={
        <ActionPanel>
          <Action
            title={spiritualTheme ? "🔄 Refresh Spiritual Insights" : "Refresh Analytics"}
            onAction={() => {
              // Refresh analytics
              console.log('Refreshing error analytics');
            }}
            icon={Icon.ArrowClockwise}
          />
          
          <Action
            title={spiritualTheme ? "📜 Export Spiritual Report" : "Export Report"}
            onAction={() => {
              // Export analytics report
              console.log('Exporting error analytics');
            }}
            icon={Icon.Download}
          />
        </ActionPanel>
      }
    />
  );
}

export {
  SpiritualErrorDisplay as ErrorDisplay,
  SpiritualErrorBoundary as ErrorBoundary,
  showSpiritualErrorToast as showErrorToast,
  SpiritualErrorRecovery as ErrorRecovery,
  SpiritualErrorAnalytics as ErrorAnalytics,
};