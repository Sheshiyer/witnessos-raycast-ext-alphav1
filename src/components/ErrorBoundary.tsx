// WitnessOS Raycast Extension - Error Boundary Component
// Comprehensive error handling with Japanese-inspired spiritual recovery

import React, { Component, ReactNode } from "react";
import { Detail, ActionPanel, Action, showToast, Toast } from "@raycast/api";
import { getSpiritualStatus } from "../utils/spiritual-naming";
import { SPIRITUAL_TERMS, ERROR_MESSAGES } from "../config/constants";

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
  retryCount: number;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: any) => void;
  maxRetries?: number;
}

/**
/**\n * Spiritual error boundary with Japanese-inspired recovery mechanisms\n */
export class SpiritualErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private maxRetries: number;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.maxRetries = props.maxRetries || 3;
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error("Spiritual Error Boundary caught an error:", error, errorInfo);
    
    this.setState({
      error,
      errorInfo,
    });

    // Call custom error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // Show error toast
    showToast({
      style: Toast.Style.Failure,
      title: SPIRITUAL_TERMS.STATUS.ERROR,
      message: "Spiritual connection disrupted - attempting recovery",
    });
  }

  /**
   * Attempt to recover from spiritual disruption
   */
  handleSpiritualRecovery = () => {
    if (this.state.retryCount < this.maxRetries) {
      this.setState(prevState => ({
        hasError: false,
        error: null,
        errorInfo: null,
        retryCount: prevState.retryCount + 1,
      }));

      showToast({
        style: Toast.Style.Animated,
        title: "Attempting Spiritual Recovery",
        message: `Recovery attempt ${this.state.retryCount + 1}/${this.maxRetries}`,
      });
    } else {
      showToast({
        style: Toast.Style.Failure,
        title: "Maximum Recovery Attempts Reached",
        message: "Please restart the consciousness connection",
      });
    }
  };

  /**
   * Reset error boundary state
   */
  handleFullReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      retryCount: 0,
    });

    showToast({
      style: Toast.Style.Success,
      title: "Spiritual Connection Reset",
      message: "Consciousness realm reconnected successfully",
    });
  };

  /**
   * Get spiritual error classification
   */
  getSpiritualErrorType(error: Error): {
    type: string;
    severity: "low" | "medium" | "high" | "critical";
    recovery: string;
  } {
    const message = error.message.toLowerCase();

    if (message.includes("network") || message.includes("fetch")) {
      return {
        type: "Connection Disruption",
        severity: "medium",
        recovery: "Check your spiritual network connection",
      };
    }

    if (message.includes("auth") || message.includes("token")) {
      return {
        type: "Authentication Failure",
        severity: "high",
        recovery: "Reconfigure your spiritual credentials",
      };
    }

    if (message.includes("rate") || message.includes("limit")) {
      return {
        type: "Spiritual Energy Overload",
        severity: "medium",
        recovery: "Wait for energy levels to stabilize",
      };
    }

    if (message.includes("parse") || message.includes("json")) {
      return {
        type: "Data Corruption",
        severity: "low",
        recovery: "Refresh consciousness data",
      };
    }

    return {
      type: "Unknown Spiritual Disturbance",
      severity: "high",
      recovery: "Perform full spiritual reset",
    };
  }

  /**
   * Generate error report markdown
   */
  generateErrorReport(): string {
    const { error, errorInfo, retryCount } = this.state;
    const errorClassification = error ? this.getSpiritualErrorType(error) : null;

    return `
# ${SPIRITUAL_TERMS.STATUS.ERROR}

The consciousness realm has experienced a spiritual disturbance. The consciousness engines have been temporarily sealed to prevent further damage.

## Error Classification
${errorClassification ? `
- **Type**: ${errorClassification.type}
- **Severity**: ${errorClassification.severity.toUpperCase()}
- **Recovery Guidance**: ${errorClassification.recovery}
` : "Unknown spiritual disturbance detected"}

## Technical Details
${error ? `
**Error Message**: ${error.message}

**Stack Trace**:
\`\`\`
${error.stack || "Stack trace not available"}
\`\`\`
` : "No error details available"}

## Recovery Status
- **Retry Attempts**: ${retryCount}/${this.maxRetries}
- **Spiritual Status**: ${getSpiritualStatus("error")}
- **Recommended Action**: ${errorClassification?.recovery || "Contact spiritual support"}

## Spiritual Guidance
When the consciousness realm experiences disruption, it is often a sign that your spiritual energy needs realignment. Take this moment to:

1. **Center Yourself**: Take deep breaths and reconnect with your inner consciousness
2. **Check Connections**: Ensure your spiritual network is stable
3. **Purify Energy**: Clear any negative influences affecting your consciousness
4. **Seek Balance**: Sometimes errors are the universe's way of encouraging rest

---

*"Even the strongest Zanpakuto can be temporarily sealed. What matters is the spirit's determination to recover."*

**Error ID**: ${Date.now().toString(36)}
**Timestamp**: ${new Date().toISOString()}
    `;
  }

  render() {
    if (this.state.hasError) {
      // Custom fallback component
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default spiritual error display
      return (
        <Detail
          markdown={this.generateErrorReport()}
          metadata={
            <Detail.Metadata>
              <Detail.Metadata.Label
                title="Error Type"
                text={this.state.error ? this.getSpiritualErrorType(this.state.error).type : "Unknown"}
                icon="⚠️"
              />
              <Detail.Metadata.Label
                title="Severity"
                text={this.state.error ? this.getSpiritualErrorType(this.state.error).severity.toUpperCase() : "UNKNOWN"}
                icon="🔥"
              />
              <Detail.Metadata.Separator />
              <Detail.Metadata.Label
                title="Recovery Attempts"
                text={`${this.state.retryCount}/${this.maxRetries}`}
                icon="🔄"
              />
              <Detail.Metadata.Label
                title="Spiritual Status"
                text={getSpiritualStatus("error")}
                icon="〰️"
              />
            </Detail.Metadata>
          }
          actions={
            <ActionPanel>
              <ActionPanel.Section title="Spiritual Recovery">
                {this.state.retryCount < this.maxRetries && (
                  <Action
                    title="Attempt Spiritual Recovery"
                    onAction={this.handleSpiritualRecovery}
                    icon="🔄"
                    shortcut={{ modifiers: ["cmd"], key: "r" }}
                  />
                )}
                <Action
                  title="Full Spiritual Reset"
                  onAction={this.handleFullReset}
                  icon="⚡"
                  shortcut={{ modifiers: ["cmd", "shift"], key: "r" }}
                />
              </ActionPanel.Section>

              <ActionPanel.Section title="Diagnostics">
                <Action.CopyToClipboard
                  title="Copy Error Report"
                  content={this.generateErrorReport()}
                  icon="📋"
                  shortcut={{ modifiers: ["cmd"], key: "c" }}
                />
                <Action.CopyToClipboard
                  title="Copy Error Details"
                  content={this.state.error?.stack || "No error details"}
                  icon="📄"
                  shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
                />
              </ActionPanel.Section>

              <ActionPanel.Section title="Support">
                <Action.OpenInBrowser
                  title="Open Support Portal"
                  url="https://witnessos.space/support"
                  icon="🆘"
                />
                <Action.OpenInBrowser
                  title="Report Spiritual Bug"
                  url="https://github.com/your-username/witnessos-raycast/issues"
                  icon="🐛"
                />
              </ActionPanel.Section>
            </ActionPanel>
          }
        />
      );
    }

    return this.props.children;
  }
}

/**
 * Hook for handling async errors in functional components
 */
export function useSpiritualErrorHandler() {
  const handleError = React.useCallback(async (error: Error, context?: string) => {
    console.error(`Spiritual error in ${context || "unknown context"}:`, error);

    const errorClassification = getSpiritualErrorType(error);
    
    await showToast({
      style: Toast.Style.Failure,
      title: errorClassification.type,
      message: errorClassification.recovery,
    });
  }, []);

  return { handleError };
}

/**
 * Utility function to classify spiritual errors
 */
function getSpiritualErrorType(error: Error): {
  type: string;
  severity: "low" | "medium" | "high" | "critical";
  recovery: string;
} {
  const message = error.message.toLowerCase();

  if (message.includes("network") || message.includes("fetch")) {
    return {
      type: "Connection Disruption",
      severity: "medium",
      recovery: "Check your spiritual network connection",
    };
  }

  if (message.includes("auth") || message.includes("token")) {
    return {
      type: "Authentication Failure",
      severity: "high",
      recovery: "Reconfigure your spiritual credentials",
    };
  }

  if (message.includes("rate") || message.includes("limit")) {
    return {
      type: "Spiritual Energy Overload",
      severity: "medium",
      recovery: "Wait for energy levels to stabilize",
    };
  }

  return {
    type: "Unknown Spiritual Disturbance",
    severity: "high",
    recovery: "Perform full spiritual reset",
  };
}

export default SpiritualErrorBoundary;
