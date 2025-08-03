// WitnessOS Raycast Extension - Spiritual Energy Indicator Component
// Visual indicators for biorhythm, spiritual power, and consciousness states

import React from "react";
import { List, Icon, Color } from "@raycast/api";
import { BiorhythmCycle } from "../types";
import { getPowerLevel, getEnergyDescription } from "../utils/spiritual-naming";

interface SpiritualIndicatorProps {
  cycles: BiorhythmCycle[];
  date?: string;
  showDetails?: boolean;
}

/**
 * Spiritual energy indicator component with Japanese-inspired terminology
 */
export function SpiritualIndicator({ cycles, date, showDetails = true }: SpiritualIndicatorProps) {
  
  /**
   * Get cycle icon based on value and phase
   */
  const getCycleIcon = (cycle: BiorhythmCycle) => {
    const value = cycle.value;
    
    if (value > 0.7) {
      return { source: Icon.ChevronUp, tintColor: Color.Green };
    } else if (value > 0.3) {
      return { source: Icon.ChevronUp, tintColor: "#90EE90" };
    } else if (value > -0.3) {
      return { source: Icon.Minus, tintColor: Color.Yellow };
    } else if (value > -0.7) {
      return { source: Icon.ChevronDown, tintColor: "#FFA500" };
    } else {
      return { source: Icon.ChevronDown, tintColor: Color.Red };
    }
  };

  /**
   * Get spiritual energy emoji for cycle type
   */
  const getCycleEmoji = (type: string): string => {
    switch (type) {
      case "physical":
        return "💪";
      case "emotional":
        return "❤️";
      case "intellectual":
        return "🧠";
      default:
        return "⚡";
    }
  };

  /**
   * Get Japanese spiritual term for cycle type
   */
  const getCycleJapaneseName = (type: string): string => {
    switch (type) {
      case "physical":
        return "体力 (Tairyoku)";
      case "emotional":
        return "感情 (Kanjō)";
      case "intellectual":
        return "知力 (Chiryoku)";
      default:
        return "霊力 (Reiryoku)";
    }
  };

  /**
   * Format percentage display
   */
  const formatPercentage = (value: number): string => {
    return `${Math.round((value + 1) * 50)}%`;
  };

  /**
   * Get phase color for visual indication
   */
  const getPhaseColor = (phase: string): string => {
    switch (phase.toLowerCase()) {
      case "high":
        return Color.Green;
      case "rising":
        return "#90EE90";
      case "critical":
        return Color.Yellow;
      case "falling":
        return "#FFA500";
      case "low":
        return Color.Red;
      default:
        return Color.SecondaryText;
    }
  };

  /**
   * Get spiritual power level description
   */
  const getSpiritualDescription = (cycle: BiorhythmCycle): string => {
    const energyDesc = getEnergyDescription(cycle.value);
    return `${cycle.description} - ${energyDesc}`;
  };

  /**
   * Calculate overall spiritual energy
   */
  const calculateOverallEnergy = (): number => {
    const average = cycles.reduce((sum, cycle) => sum + cycle.value, 0) / cycles.length;
    return average;
  };

  /**
   * Get overall spiritual status
   */
  const getOverallStatus = (): { 
    level: string; 
    color: string; 
    japanese: string; 
    description: string;
  } => {
    const overallEnergy = calculateOverallEnergy();
    const powerLevel = getPowerLevel(Math.round((overallEnergy + 1) * 50));
    
    return {
      level: powerLevel.name,
      color: powerLevel.color,
      japanese: powerLevel.name.split(' ')[0], // Extract Japanese part
      description: getEnergyDescription(overallEnergy),
    };
  };

  const overallStatus = getOverallStatus();
  const sectionTitle = date 
    ? `🌊 Seimei no Nami (生命の波) - ${date}`
    : "🌊 Seimei no Nami (生命の波) - Life Wave Status";

  return (
    <List.Section title={sectionTitle}>
      {/* Overall Spiritual Status */}
      <List.Item
        title="Overall Spiritual Energy"
        subtitle={`${overallStatus.japanese} - ${overallStatus.description}`}
        icon={{
          source: "👑",
          tintColor: overallStatus.color,
        }}
        accessories={[
          {
            text: formatPercentage(calculateOverallEnergy()),
            icon: {
              source: Icon.Circle,
              tintColor: overallStatus.color,
            },
          },
        ]}
      />

      {/* Individual Cycle Status */}
      {cycles.map((cycle) => (
        <List.Item
          key={cycle.type}
          title={`${getCycleEmoji(cycle.type)} ${cycle.type.charAt(0).toUpperCase() + cycle.type.slice(1)}`}
          subtitle={showDetails ? getSpiritualDescription(cycle) : cycle.description}
          icon={getCycleIcon(cycle)}
          accessories={[
            {
              text: formatPercentage(cycle.value),
              tooltip: "Spiritual Energy Level",
            },
            {
              text: cycle.phase,
              icon: {
                source: Icon.Circle,
                tintColor: getPhaseColor(cycle.phase),
              },
              tooltip: "Current Phase",
            },
            {
              text: `${cycle.daysToNext}d`,
              tooltip: "Days to Next Peak/Critical",
            },
          ]}
        />
      ))}

      {/* Spiritual Guidance */}
      <List.Item
        title="🔮 Spiritual Guidance"
        subtitle="Channel your energy wisely based on current cycles"
        icon={{
          source: Icon.Lightbulb,
          tintColor: Color.Yellow,
        }}
        accessories={[
          {
            text: "View Recommendations",
            icon: {
              source: Icon.ArrowRight,
              tintColor: Color.SecondaryText,
            },
          },
        ]}
      />
    </List.Section>
  );
}

/**
 * Compact spiritual indicator for dashboard views
 */
export function CompactSpiritualIndicator({ cycles }: { cycles: BiorhythmCycle[] }) {
  const calculateOverallEnergy = (): number => {
    return cycles.reduce((sum, cycle) => sum + cycle.value, 0) / cycles.length;
  };

  const overallEnergy = calculateOverallEnergy();
  const powerLevel = getPowerLevel(Math.round((overallEnergy + 1) * 50));

  return (
    <List.Item
      title="Spiritual Energy Status"
      subtitle={`${powerLevel.name} - ${getEnergyDescription(overallEnergy)}`}
      icon={{
        source: "〰️",
        tintColor: powerLevel.color,
      }}
      accessories={[
        {
          text: `${Math.round((overallEnergy + 1) * 50)}%`,
          icon: {
            source: Icon.Circle,
            tintColor: powerLevel.color,
          },
        },
      ]}
    />
  );
}

/**
 * Spiritual energy progress bar component
 */
export function SpiritualEnergyBar({ 
  value, 
  label, 
  showPercentage = true 
}: { 
  value: number; 
  label: string; 
  showPercentage?: boolean;
}) {
  const percentage = Math.round((value + 1) * 50);
  const powerLevel = getPowerLevel(percentage);

  return (
    <List.Item
      title={label}
      subtitle={getEnergyDescription(value)}
      icon={{
        source: Icon.BarChart,
        tintColor: powerLevel.color,
      }}
      accessories={[
        ...(showPercentage ? [{
          text: `${percentage}%`,
          tooltip: "Energy Level",
        }] : []),
        {
          text: powerLevel.name.split(' ')[1] || powerLevel.name, // English part
          icon: {
            source: Icon.Circle,
            tintColor: powerLevel.color,
          },
          tooltip: "Power Level",
        },
      ]}
    />
  );
}

export default SpiritualIndicator;
