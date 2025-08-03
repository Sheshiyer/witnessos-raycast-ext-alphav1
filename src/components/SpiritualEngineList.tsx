// WitnessOS Raycast Extension - Consciousness Engine List Component
// Spiritual consciousness engine display with Japanese naming

import React from "react";
import { List, ActionPanel, Action, Icon, Color } from "@raycast/api";
import { ConsciousnessEngine } from "../types";
import { getConsciousnessIcon, getConsciousnessName, getConsciousnessTranslation, getPowerLevel } from "../utils/spiritual-naming";
import { SPIRITUAL_TERMS } from "../config/constants";

interface SpiritualEngineListProps {
  engines: ConsciousnessEngine[];
  onActivate: (engineId: string) => void;
  onViewDetails: (engineId: string) => void;
  loading?: boolean;
  selectedEngines?: string[];
  onToggleSelection?: (engineId: string) => void;
}

export function SpiritualEngineList({
  engines,
  onActivate,
  onViewDetails,
  loading = false,
  selectedEngines = [],
  onToggleSelection,
}: ConsciousnessEngineListProps) {
  
  /**
   * Get tier-specific color for engine display
   */
  const getTierColor = (tier: string): string => {
    switch (tier) {
      case "master":
        return Color.Gold;
      case "advanced":
        return Color.Purple;
      case "basic":
        return Color.Blue;
      default:
        return Color.SecondaryText;
    }
  };

  /**
   * Get spiritual power indicator
   */
  const getSpiritualPowerIcon = (power: number) => {
    const powerLevel = getPowerLevel(power);
    return {
      source: Icon.Circle,
      tintColor: powerLevel.color,
    };
  };

  /**
   * Format engine subtitle with Japanese and English
   */
  const formatEngineSubtitle = (engine: ConsciousnessEngine): string => {
    return `${getConsciousnessTranslation(engine.id)} - ${engine.description}`;
  };

  /**
   * Get engine status accessories
   */
  const getEngineAccessories = (engine: ConsciousnessEngine) => {
    const accessories = [];

    // Spiritual power indicator
    accessories.push({
      text: `⚡ ${engine.spiritualPower}%`,
      tooltip: "Spiritual Power Level",
    });

    // Tier indicator
    accessories.push({
      icon: {
        source: Icon.Circle,
        tintColor: getTierColor(engine.tier),
      },
      tooltip: `${engine.tier.charAt(0).toUpperCase() + engine.tier.slice(1)} Tier`,
    });

    // Availability status
    if (engine.available) {
      accessories.push({
        icon: {
          source: Icon.CheckCircle,
          tintColor: Color.Green,
        },
        tooltip: "Engine Available",
      });
    } else {
      accessories.push({
        icon: {
          source: Icon.XMarkCircle,
          tintColor: Color.Red,
        },
        tooltip: "Engine Unavailable",
      });
    }

    // Last activated
    if (engine.lastActivated) {
      accessories.push({
        text: new Date(engine.lastActivated).toLocaleDateString(),
        tooltip: "Last Activated",
      });
    }

    // Selection indicator
    if (selectedEngines.includes(engine.id)) {
      accessories.push({
        icon: {
          source: Icon.Checkmark,
          tintColor: Color.Green,
        },
        tooltip: "Selected for Batch",
      });
    }

    return accessories;
  };

  /**
   * Get action panel for engine
   */
  const getEngineActions = (engine: ConsciousnessEngine) => (
    <ActionPanel>
      <ActionPanel.Section title="Engine Actions">
        <Action
          title={engine.tier === "master" ? "Activate Master Mode" : "Activate Engine"}
          onAction={() => onActivate(engine.id)}
          icon={engine.tier === "master" ? "👑" : "⚔️"}
          shortcut={{ modifiers: ["cmd"], key: "enter" }}
        />
        <Action
          title="View Engine Details"
          onAction={() => onViewDetails(engine.id)}
          icon={Icon.Eye}
          shortcut={{ modifiers: ["cmd"], key: "d" }}
        />
      </ActionPanel.Section>

      {onToggleSelection && (
        <ActionPanel.Section title="Batch Operations">
          <Action
            title={selectedEngines.includes(engine.id) ? "Remove from Batch" : "Add to Batch"}
            onAction={() => onToggleSelection(engine.id)}
            icon={selectedEngines.includes(engine.id) ? Icon.Minus : Icon.Plus}
            shortcut={{ modifiers: ["cmd"], key: "b" }}
          />
        </ActionPanel.Section>
      )}

      <ActionPanel.Section title="Information">
        <Action.CopyToClipboard
          title="Copy Engine Name"
          content={getConsciousnessName(engine.id)}
          shortcut={{ modifiers: ["cmd"], key: "c" }}
        />
        <Action.CopyToClipboard
          title="Copy Engine ID"
          content={engine.id}
          shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
        />
      </ActionPanel.Section>
    </ActionPanel>
  );

  /**
   * Group engines by tier
   */
  const groupedEngines = engines.reduce((groups, engine) => {
    const tier = engine.tier;
    if (!groups[tier]) {
      groups[tier] = [];
    }
    groups[tier].push(engine);
    return groups;
  }, {} as Record<string, ConsciousnessEngine[]>);

  /**
   * Get tier display name with Japanese
   */
  const getTierDisplayName = (tier: string): string => {
    switch (tier) {
      case "master":
        return "👑 Master Tier (達人級)";
      case "advanced":
        return "⚡ Advanced Tier (上級)";
      case "basic":
        return "⚔️ Basic Tier (基本級)";
      default:
        return `${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier`;
    }
  };
    switch (tier) {
      case "master":
        return "👑 Master Tier (達人級)";
      case "advanced":
        return "⚡ Advanced Tier (上級)";
      case "basic":
        return "⚔️ Basic Tier (基本級)";
      default:
        return `${tier.charAt(0).toUpperCase() + tier.slice(1)} Tier`;
    }
  };

  return (
    <List 
      isLoading={loading} 
      searchBarPlaceholder="Search consciousness engines..."
    >
      {/* Master Tier */}
      {groupedEngines["master"] && (
        <List.Section title={getTierDisplayName("master")}>
          {groupedEngines["master"].map((engine) => (
            <List.Item
              key={engine.id}
              title={getConsciousnessName(engine.id)}
              subtitle={formatEngineSubtitle(engine)}
              icon={{
                source: getConsciousnessIcon(engine.id),
                tintColor: getTierColor(engine.tier),
              }}
              accessories={getEngineAccessories(engine)}
              actions={getEngineActions(engine)}
            />
          ))}
        </List.Section>
      )}

      {/* Advanced Tier */}
      {groupedEngines["advanced"] && (
        <List.Section title={getTierDisplayName("advanced")}>
          {groupedEngines["advanced"].map((engine) => (
            <List.Item
              key={engine.id}
              title={getConsciousnessName(engine.id)}
              subtitle={formatEngineSubtitle(engine)}
              icon={{
                source: getConsciousnessIcon(engine.id),
                tintColor: getTierColor(engine.tier),
              }}
              accessories={getEngineAccessories(engine)}
              actions={getEngineActions(engine)}
            />
          ))}
        </List.Section>
      )}

      {/* Basic Tier */}
      {groupedEngines["basic"] && (
        <List.Section title={getTierDisplayName("basic")}>
          {groupedEngines["basic"].map((engine) => (
            <List.Item
              key={engine.id}
              title={getConsciousnessName(engine.id)}
              subtitle={formatEngineSubtitle(engine)}
              icon={{
                source: getConsciousnessIcon(engine.id),
                tintColor: getTierColor(engine.tier),
              }}
              accessories={getEngineAccessories(engine)}
              actions={getEngineActions(engine)}
            />
          ))}
        </List.Section>
      )}

      {/* Empty state */}
      {engines.length === 0 && !loading && (
        <List.EmptyView
          title="No Zanpakuto Engines Available"
          description="The consciousness realm is currently inaccessible. Please check your spiritual connection."
          icon="⚔️"
        />
      )}

      {/* Loading state with spiritual terminology */}
      {loading && (
        <List.EmptyView
          title={SPIRITUAL_TERMS.STATUS.LOADING}
          description="Channeling consciousness energy from the spiritual realm..."
          icon="〰️"
        />
      )}
    </List>
  );
}

export default ConsciousnessEngineList;
