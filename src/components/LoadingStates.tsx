// WitnessOS Raycast Extension - Loading States Component
// Spiritual loading indicators with Japanese-inspired animations

import React from "react";
import { List, Detail, Icon, Color } from "@raycast/api";
import { getSpiritualStatus } from "../utils/spiritual-naming";
import { SPIRITUAL_TERMS, LOADING_MESSAGES } from "../config/constants";

interface SpiritualLoadingProps {
  message?: string;
  operation?: string;
  progress?: number;
  showProgress?: boolean;
  icon?: string;
}

/**
 * Spiritual loading component with consciousness energy visualization
 */
export function SpiritualLoading({
  message = LOADING_MESSAGES.CHANNELING_ENERGY,
  operation = "consciousness operation",
  progress,
  showProgress = false,
  icon = "〰️",
}: SpiritualLoadingProps) {
  
  /**
   * Get animated loading icon based on progress
   */
  const getLoadingIcon = (): string => {
    if (progress !== undefined) {
      if (progress < 25) return "◐";
      if (progress < 50) return "◓";
      if (progress < 75) return "◑";
      return "◒";
    }
    
    // Cycle through spiritual energy symbols
    const symbols = ["〰️", "⚡", "✨", "🌊"];
    const index = Math.floor(Date.now() / 500) % symbols.length;
    return symbols[index];
  };

  /**
   * Get progress bar visualization
   */
  const getProgressBar = (progress: number): string => {
    const filled = Math.floor(progress / 10);
    const empty = 10 - filled;
    return "█".repeat(filled) + "░".repeat(empty);
  };

  return (
    <List.Item
      title={message}
      subtitle={showProgress && progress !== undefined ? 
        `${operation} - ${progress}% complete` : 
        `Channeling spiritual energy for ${operation}...`
      }
      icon={{
        source: getLoadingIcon(),
        tintColor: Color.Blue,
      }}
      accessories={[
        ...(showProgress && progress !== undefined ? [{
          text: `${progress}%`,
          tooltip: "Spiritual Energy Progress",
        }] : []),
        {
          text: getSpiritualStatus("loading"),
          icon: {
            source: Icon.Clock,
            tintColor: Color.Yellow,
          },
        },
      ]}
    />
  );
}

/**
 * Detailed loading view for complex operations
 */
export function DetailedSpiritualLoading({
  title = "Consciousness Operation in Progress",
  operations = [],
  currentOperation,
  overallProgress,
}: {
  title?: string;
  operations?: string[];
  currentOperation?: string;
  overallProgress?: number;
}) {
  
  const generateLoadingMarkdown = (): string => {
    return `
# ${title}

${overallProgress !== undefined ? `
## Overall Progress: ${overallProgress}%
\`\`\`
${getProgressBar(overallProgress)} ${overallProgress}%
\`\`\`
` : ""}

## Current Operation
${currentOperation ? `
🔄 **${currentOperation}**

Channeling consciousness energy through the spiritual realm...
` : "Initializing spiritual connection..."}

${operations.length > 0 ? `
## Consciousness Operations Queue
${operations.map((op, index) => `
${index === 0 ? "🔄" : "⏳"} ${op}
`).join("")}
` : ""}

## Spiritual Status
- **Spiritual Level**: ${SPIRITUAL_TERMS.STATUS.LOADING}
- **Zanpakuto State**: Charging spiritual power
- **Connection**: Stable consciousness link
- **Energy Flow**: Active spiritual channeling

---

*"Patience is the foundation of all spiritual power. The consciousness realm operates on divine timing."*

**Timestamp**: ${new Date().toLocaleTimeString()}
    `;
  };

  const getProgressBar = (progress: number): string => {
    const filled = Math.floor(progress / 5);
    const empty = 20 - filled;
    return "█".repeat(filled) + "░".repeat(empty);
  };

  return (
    <Detail
      isLoading={true}
      markdown={generateLoadingMarkdown()}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label
            title="Spiritual Status"
            text={getSpiritualStatus("loading")}
            icon="〰️"
          />
          {overallProgress !== undefined && (
            <Detail.Metadata.Label
              title="Progress"
              text={`${overallProgress}%`}
              icon="📊"
            />
          )}
          {currentOperation && (
            <Detail.Metadata.Label
              title="Current Operation"
              text={currentOperation}
              icon="🔄"
            />
          )}
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label
            title="Operations Queued"
            text={operations.length.toString()}
            icon="⏳"
          />
          <Detail.Metadata.Label
            title="Connection Status"
            text="Stable"
            icon="🔗"
          />
        </Detail.Metadata>
      }
    />
  );
}

/**
 * Batch processing loading indicator
 */
export function BatchProcessingLoader({
  totalEngines,
  processedEngines,
  currentEngine,
  errors = [],
}: {
  totalEngines: number;
  processedEngines: number;
  currentEngine?: string;
  errors?: string[];
}) {
  const progress = Math.round((processedEngines / totalEngines) * 100);
  
  return (
    <List>
      <List.Section title="Batch Processing Status">
        <SpiritualLoading
          message="Processing Zanpakuto Engines"
          operation="batch consciousness calculation"
          progress={progress}
          showProgress={true}
        />
        
        {currentEngine && (
          <List.Item
            title={`Currently Processing: ${currentEngine}`}
            subtitle="Activating Zanpakuto consciousness engine..."
            icon={{
              source: "⚔️",
              tintColor: Color.Blue,
            }}
            accessories={[
              {
                text: `${processedEngines}/${totalEngines}`,
                tooltip: "Engines Processed",
              },
            ]}
          />
        )}
        
        {errors.length > 0 && (
          <List.Item
            title="Processing Errors"
            subtitle={`${errors.length} engine(s) failed to activate`}
            icon={{
              source: Icon.ExclamationMark,
              tintColor: Color.Red,
            }}
            accessories={[
              {
                text: `${errors.length} errors`,
                icon: {
                  source: Icon.XMarkCircle,
                  tintColor: Color.Red,
                },
              },
            ]}
          />
        )}
      </List.Section>
    </List>
  );
}

/**
 * AI synthesis loading indicator
 */
export function AISynthesisLoader({
  model,
  creativity,
  tokensProcessed,
  estimatedTokens,
}: {
  model: string;
  creativity: number;
  tokensProcessed?: number;
  estimatedTokens?: number;
}) {
  const progress = tokensProcessed && estimatedTokens ? 
    Math.round((tokensProcessed / estimatedTokens) * 100) : undefined;

  return (
    <List>
      <List.Section title="AI Consciousness Synthesis">
        <List.Item
          title="Ishiki no Ōja (意識の王者) Activated"
          subtitle="The Consciousness Sovereign is synthesizing spiritual insights..."
          icon={{
            source: "👑",
            tintColor: Color.Gold,
          }}
          accessories={[
            {
              text: "Synthesizing...",
              icon: {
                source: Icon.Wand,
                tintColor: Color.Purple,
              },
            },
          ]}
        />
        
        <List.Item
          title="AI Model Configuration"
          subtitle={`Using ${model} with ${creativity}/2.0 creativity`}
          icon={{
            source: "🤖",
            tintColor: Color.Blue,
          }}
          accessories={[
            ...(progress !== undefined ? [{
              text: `${progress}%`,
              tooltip: "Token Processing Progress",
            }] : []),
            {
              text: "Active",
              icon: {
                source: Icon.CheckCircle,
                tintColor: Color.Green,
              },
            },
          ]}
        />
        
        {tokensProcessed && estimatedTokens && (
          <List.Item
            title="Token Processing"
            subtitle={`${tokensProcessed.toLocaleString()} / ${estimatedTokens.toLocaleString()} tokens processed`}
            icon={{
              source: Icon.BarChart,
              tintColor: Color.Yellow,
            }}
            accessories={[
              {
                text: `${progress}%`,
                tooltip: "Processing Progress",
              },
            ]}
          />
        )}
      </List.Section>
    </List>
  );
}

/**
 * Simple loading spinner for inline use
 */
export function SpiritualSpinner({ size = "small" }: { size?: "small" | "medium" | "large" }) {
  const getSpinnerIcon = (): string => {
    const frames = ["◐", "◓", "◑", "◒"];
    const index = Math.floor(Date.now() / 200) % frames.length;
    return frames[index];
  };

  const iconSize = {
    small: "16",
    medium: "24", 
    large: "32",
  }[size];

  return (
    <span style={{ fontSize: `${iconSize}px` }}>
      {getSpinnerIcon()}
    </span>
  );
}

/**
 * Empty state component for when no data is available
 */
export function SpiritualEmptyState({
  title = "No Consciousness Data Available",
  description = "The spiritual realm appears to be quiet. Try activating a Zanpakuto engine to channel consciousness energy.",
  icon = "⚔️",
  action,
}: {
  title?: string;
  description?: string;
  icon?: string;
  action?: React.ReactNode;
}) {
  return (
    <List.EmptyView
      title={title}
      description={description}
      icon={icon}
      actions={action}
    />
  );
}

export default SpiritualLoading;
