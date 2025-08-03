// WitnessOS Raycast Extension - Enhanced Visual Feedback Components
// Advanced visual indicators, progress bars, and status displays with accessibility

import React from "react";
import { List, Detail, Icon, Color, ActionPanel, Action } from "@raycast/api";
import { BiorhythmCycle } from "../types";
import { getSpiritualStatus } from "../utils/spiritual-naming";

interface ProgressIndicatorProps {
  value: number; // 0-100
  label: string;
  icon?: string;
  color?: Color;
  showPercentage?: boolean;
  size?: "small" | "medium" | "large";
  animated?: boolean;
  spiritualTheme?: boolean;
}

/**
 * Enhanced progress indicator with spiritual theming and accessibility
 */
export function SpiritualProgressIndicator({
  value,
  label,
  icon = "⚡",
  color = Color.Blue,
  showPercentage = true,
  size = "medium",
  animated = true,
  spiritualTheme = true
}: ProgressIndicatorProps) {
  
  const getProgressBar = (progress: number, barSize: string): string => {
    const lengths = { small: 5, medium: 10, large: 20 };
    const length = lengths[barSize as keyof typeof lengths] || 10;
    const filled = Math.floor((progress / 100) * length);
    const empty = length - filled;
    
    if (spiritualTheme) {
      return "█".repeat(filled) + "░".repeat(empty);
    }
    return "▓".repeat(filled) + "░".repeat(empty);
  };

  const getAnimatedIcon = (): string => {
    if (!animated) return icon;
    
    const spiritualIcons = ["⚡", "✨", "🌊", "〰️"];
    const index = Math.floor(Date.now() / 800) % spiritualIcons.length;
    return spiritualIcons[index];
  };

  const getSpiritualDescription = (progress: number): string => {
    if (progress >= 90) return "Soul King Level Energy";
    if (progress >= 75) return "Captain Class Power";
    if (progress >= 50) return "Lieutenant Level";
    if (progress >= 25) return "Seated Officer";
    return "Academy Student";
  };

  return (
    <List.Item
      title={label}
      subtitle={spiritualTheme ? getSpiritualDescription(value) : `Progress: ${value}%`}
      icon={{
        source: getAnimatedIcon(),
        tintColor: color,
      }}
      accessories={[
        {
          text: getProgressBar(value, size),
          tooltip: `${label}: ${value}%`,
        },
        ...(showPercentage ? [{
          text: `${Math.round(value)}%`,
          icon: {
            source: Icon.BarChart,
            tintColor: color,
          },
        }] : []),
      ]}
    />
  );
}

interface StatusBadgeProps {
  status: "success" | "warning" | "error" | "info" | "loading";
  label: string;
  description?: string;
  spiritualTheme?: boolean;
  pulsing?: boolean;
}

/**
 * Enhanced status badge with spiritual theming
 */
export function SpiritualStatusBadge({
  status,
  label,
  description,
  spiritualTheme = true,
  pulsing = false
}: StatusBadgeProps) {
  
  const getStatusConfig = () => {
    const configs = {
      success: {
        icon: spiritualTheme ? "🌸" : Icon.CheckCircle,
        color: Color.Green,
        spiritualLabel: "Harmony Achieved"
      },
      warning: {
        icon: spiritualTheme ? "⚠️" : Icon.ExclamationMark,
        color: Color.Orange,
        spiritualLabel: "Energy Imbalance"
      },
      error: {
        icon: spiritualTheme ? "💥" : Icon.XMarkCircle,
        color: Color.Red,
        spiritualLabel: "Spiritual Disruption"
      },
      info: {
        icon: spiritualTheme ? "🔮" : Icon.Info,
        color: Color.Blue,
        spiritualLabel: "Consciousness Insight"
      },
      loading: {
        icon: spiritualTheme ? "〰️" : Icon.Clock,
        color: Color.Yellow,
        spiritualLabel: "Channeling Energy"
      }
    };
    return configs[status];
  };

  const config = getStatusConfig();
  const displayLabel = spiritualTheme ? config.spiritualLabel : label;

  return (
    <List.Item
      title={displayLabel}
      subtitle={description || label}
      icon={{
        source: config.icon,
        tintColor: config.color,
      }}
      accessories={[
        {
          icon: {
            source: pulsing ? Icon.Circle : Icon.Dot,
            tintColor: config.color,
          },
          tooltip: `Status: ${status}`,
        },
      ]}
    />
  );
}

interface EnergyMeterProps {
  cycles: BiorhythmCycle[];
  showDetails?: boolean;
  compact?: boolean;
  animated?: boolean;
}

/**
 * Enhanced energy meter with multiple cycle visualization
 */
export function SpiritualEnergyMeter({
  cycles,
  showDetails = true,
  compact = false,
  animated = true
}: EnergyMeterProps) {
  
  const getCycleVisualization = (cycle: BiorhythmCycle): string => {
    const value = cycle.value;
    const normalized = Math.round(((value + 1) / 2) * 100);
    
    if (compact) {
      if (normalized > 75) return "🔥";
      if (normalized > 50) return "⚡";
      if (normalized > 25) return "✨";
      return "💤";
    }
    
    const barLength = 8;
    const filled = Math.floor((normalized / 100) * barLength);
    const empty = barLength - filled;
    return "█".repeat(filled) + "░".repeat(empty);
  };

  const getCycleColor = (value: number): Color => {
    if (value > 0.5) return Color.Green;
    if (value > 0) return Color.Yellow;
    if (value > -0.5) return Color.Orange;
    return Color.Red;
  };

  const getOverallEnergy = (): number => {
    const average = cycles.reduce((sum, cycle) => sum + cycle.value, 0) / cycles.length;
    return Math.round(((average + 1) / 2) * 100);
  };

  const getSpiritualPhase = (energy: number): string => {
    if (energy >= 80) return "Bankai State";
    if (energy >= 60) return "Shikai Released";
    if (energy >= 40) return "Sealed State";
    if (energy >= 20) return "Training Mode";
    return "Recovery Phase";
  };

  const overallEnergy = getOverallEnergy();

  if (compact) {
    return (
      <List.Item
        title="Spiritual Energy"
        subtitle={getSpiritualPhase(overallEnergy)}
        icon="⚡"
        accessories={[
          {
            text: cycles.map(cycle => getCycleVisualization(cycle)).join(" "),
            tooltip: "Physical | Emotional | Intellectual",
          },
          {
            text: `${overallEnergy}%`,
            icon: {
              source: Icon.BarChart,
              tintColor: getCycleColor(overallEnergy / 50 - 1),
            },
          },
        ]}
      />
    );
  }

  return (
    <List.Section title="🌊 Spiritual Energy Cycles">
      {cycles.map((cycle, index) => (
        <List.Item
          key={index}
          title={`${cycle.type.charAt(0).toUpperCase() + cycle.type.slice(1)} Energy`}
          subtitle={showDetails ? `Phase: ${cycle.phase} | Value: ${Math.round(((cycle.value + 1) / 2) * 100)}%` : undefined}
          icon={{
            source: cycle.type === "physical" ? "💪" : cycle.type === "emotional" ? "❤️" : "🧠",
            tintColor: getCycleColor(cycle.value),
          }}
          accessories={[
            {
              text: getCycleVisualization(cycle),
              tooltip: `${cycle.type} energy: ${Math.round(((cycle.value + 1) / 2) * 100)}%`,
            },
          ]}
        />
      ))}
      <List.Item
        title="Overall Spiritual Power"
        subtitle={getSpiritualPhase(overallEnergy)}
        icon={{
          source: "⚡",
          tintColor: getCycleColor(overallEnergy / 50 - 1),
        }}
        accessories={[
          {
            text: `${overallEnergy}%`,
            icon: {
              source: Icon.BarChart,
              tintColor: getCycleColor(overallEnergy / 50 - 1),
            },
          },
        ]}
      />
    </List.Section>
  );
}

interface NotificationBannerProps {
  type: "success" | "warning" | "error" | "info";
  title: string;
  message: string;
  action?: {
    label: string;
    onAction: () => void;
  };
  dismissible?: boolean;
  onDismiss?: () => void;
}

/**
 * Enhanced notification banner with spiritual theming
 */
export function SpiritualNotificationBanner({
  type,
  title,
  message,
  action,
  dismissible = true,
  onDismiss
}: NotificationBannerProps) {
  
  const getTypeConfig = () => {
    const configs = {
      success: {
        icon: "🌸",
        color: Color.Green,
        prefix: "Harmony:"
      },
      warning: {
        icon: "⚠️",
        color: Color.Orange,
        prefix: "Caution:"
      },
      error: {
        icon: "💥",
        color: Color.Red,
        prefix: "Disruption:"
      },
      info: {
        icon: "🔮",
        color: Color.Blue,
        prefix: "Insight:"
      }
    };
    return configs[type];
  };

  const config = getTypeConfig();

  return (
    <List.Item
      title={`${config.prefix} ${title}`}
      subtitle={message}
      icon={{
        source: config.icon,
        tintColor: config.color,
      }}
      actions={
        <ActionPanel>
          {action && (
            <Action
              title={action.label}
              onAction={action.onAction}
              icon={Icon.ArrowRight}
            />
          )}
          {dismissible && onDismiss && (
            <Action
              title="Dismiss"
              onAction={onDismiss}
              icon={Icon.XMarkCircle}
              shortcut={{ modifiers: ["cmd"], key: "d" }}
            />
          )}
        </ActionPanel>
      }
    />
  );
}

interface AccessibilityProps {
  children: React.ReactNode;
  ariaLabel?: string;
  role?: string;
  description?: string;
}

/**
 * Accessibility wrapper for enhanced screen reader support
 */
export function AccessibilityWrapper({
  children,
  ariaLabel,
  role,
  description
}: AccessibilityProps) {
  // Note: Raycast handles accessibility internally, but we can enhance with better descriptions
  return (
    <>
      {children}
    </>
  );
}

export {
  SpiritualProgressIndicator as ProgressIndicator,
  SpiritualStatusBadge as StatusBadge,
  SpiritualEnergyMeter as EnergyMeter,
  SpiritualNotificationBanner as NotificationBanner,
};