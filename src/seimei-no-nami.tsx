// WitnessOS Raycast Extension - Seimei no Nami Command
// Life Wave Zanpakuto for biorhythm consciousness monitoring

import React, { useState, useEffect } from "react";
import { ActionPanel, Action, List, Detail, showToast, Toast, useNavigation } from "@raycast/api";
import { simpleAPI } from "./api/simple-client";
import { SpiritualIndicator } from "./components/SpiritualIndicator";
import { getZanpakutoName, getEnergyDescription } from "./utils/spiritual-naming";
import { BiorhythmResult, BiorhythmCycle } from "./types/index";
import { SUCCESS_MESSAGES } from "./config/constants";

export default function SeimeiNoNami() {
  const [loading, setLoading] = useState(true);
  const [biorhythmData, setBiorhythmData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const { push } = useNavigation();

  // Load biorhythm data on component mount
  useEffect(() => {
    loadBiorhythmData();
  }, [selectedDate]);

  /**
   * Load biorhythm calculation with automatic storage
   */
  async function loadBiorhythmData() {
    try {
      setLoading(true);
      setError(null);

      await showToast({
        style: Toast.Style.Animated,
        title: "Activating Seimei no Nami...",
        message: "Channeling Life Wave consciousness...",
      });

      // Import storage system
      const { calculateWithStorage } = await import("../reading-storage");

      // Use calculateWithStorage to automatically store the reading
      const { result } = await calculateWithStorage(
        "biorhythm",
        { target_date: selectedDate },
        async () => {
          const apiResult = await simpleAPI.getBiorhythm(selectedDate);
          if (!apiResult.success || !apiResult.data) {
            throw new Error(apiResult.message || "Failed to calculate biorhythm");
          }
          return apiResult.data;
        }
      );

      setBiorhythmData(result);
      await showToast({
        style: Toast.Style.Success,
        title: "Life Wave Activated!",
        message: "Reading stored in consciousness archive",
      });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setError(errorMessage);
      await showToast({
        style: Toast.Style.Failure,
        title: "Seimei no Nami Activation Failed",
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  /**
   * Show detailed biorhythm analysis
   */
  function showDetailedView() {
    if (!biorhythmData) return;

    const markdown = generateBiorhythmMarkdown(biorhythmData);
    
    push(
      <Detail
        markdown={markdown}
        metadata={
          <Detail.Metadata>
            <Detail.Metadata.Label
              title="Zanpakuto Engine"
              text={getZanpakutoName("biorhythm")}
              icon="〰️"
            />
            <Detail.Metadata.Label
              title="Target Date"
              text={biorhythmData.target_date}
              icon="📅"
            />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label
              title="Physical Energy"
              text={`${Math.round((biorhythmData.physical.value + 1) * 50)}%`}
              icon="💪"
            />
            <Detail.Metadata.Label
              title="Emotional Energy"
              text={`${Math.round((biorhythmData.emotional.value + 1) * 50)}%`}
              icon="❤️"
            />
            <Detail.Metadata.Label
              title="Intellectual Energy"
              text={`${Math.round((biorhythmData.intellectual.value + 1) * 50)}%`}
              icon="🧠"
            />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label
              title="Overall Energy"
              text={`${Math.round((biorhythmData.overall_energy + 1) * 50)}%`}
              icon="⚡"
            />
          </Detail.Metadata>
        }
        actions={
          <ActionPanel>
            <Action.CopyToClipboard
              title="Copy Biorhythm Report"
              content={markdown}
              icon="📋"
            />
            <Action
              title="Refresh Life Wave"
              onAction={loadBiorhythmData}
              icon="🔄"
            />
          </ActionPanel>
        }
      />
    );
  }

  /**
   * Generate biorhythm markdown report
   */
  function generateBiorhythmMarkdown(data: BiorhythmResult): string {
    return `
# 〰️ Seimei no Nami (生命の波) - Life Wave Analysis

*The Life Wave Zanpakuto reveals the rhythmic patterns of your spiritual energy as it flows through the cycles of existence.*

## Energy Cycles for ${data.target_date}

### 💪 Physical Cycle: ${Math.round((data.physical.value + 1) * 50)}%
**Phase**: ${data.physical.phase.toUpperCase()}
${data.physical.description}

${getEnergyDescription(data.physical.value)}

### ❤️ Emotional Cycle: ${Math.round((data.emotional.value + 1) * 50)}%
**Phase**: ${data.emotional.phase.toUpperCase()}
${data.emotional.description}

${getEnergyDescription(data.emotional.value)}

### 🧠 Intellectual Cycle: ${Math.round((data.intellectual.value + 1) * 50)}%
**Phase**: ${data.intellectual.phase.toUpperCase()}
${data.intellectual.description}

${getEnergyDescription(data.intellectual.value)}

## Overall Spiritual Energy: ${Math.round((data.overall_energy + 1) * 50)}%

${getEnergyDescription(data.overall_energy)}

## Life Wave Recommendations

${data.recommendations.map((rec: string) => `• ${rec}`).join('\n')}

## Spiritual Guidance

The Life Wave Zanpakuto has revealed the current state of your spiritual energy cycles. These natural rhythms influence every aspect of your consciousness and daily experience. By understanding these patterns, you can:

- **Optimize Your Energy**: Plan important activities during high-energy phases
- **Honor Your Rhythms**: Rest and recharge during low-energy periods
- **Navigate Challenges**: Use critical periods for breakthrough and transformation
- **Enhance Performance**: Align your actions with your natural energy flow

Remember that these cycles are natural and necessary. Low periods are not failures but opportunities for renewal and inner reflection. High periods are gifts to be used wisely for growth and achievement.

## Energy Flow Visualization

\`\`\`
Physical:     ${generateEnergyBar(data.physical.value)}
Emotional:    ${generateEnergyBar(data.emotional.value)}
Intellectual: ${generateEnergyBar(data.intellectual.value)}
Overall:      ${generateEnergyBar(data.overall_energy)}
\`\`\`

---

*"Life flows in waves, each crest and trough serving the greater rhythm of consciousness. Ride the waves with wisdom, and let the Life Wave guide your spiritual journey."*

**Generated by Seimei no Nami (生命の波) - Life Wave Zanpakuto**
    `;
  }

  /**
   * Generate energy bar visualization
   */
  function generateEnergyBar(value: number): string {
    const percentage = Math.round((value + 1) * 50);
    const filled = Math.floor(percentage / 10);
    const empty = 10 - filled;
    return `${"█".repeat(filled)}${"░".repeat(empty)} ${percentage}%`;
  }

  if (loading) {
    return (
      <List isLoading={true}>
        <List.EmptyView
          title="Activating Seimei no Nami..."
          description="The Life Wave Zanpakuto is analyzing your spiritual energy cycles..."
          icon="〰️"
        />
      </List>
    );
  }

  if (error) {
    return (
      <List>
        <List.Item
          title="Seimei no Nami Activation Failed"
          subtitle={error}
          icon="⚠️"
          actions={
            <ActionPanel>
              <Action
                title="Retry Activation"
                onAction={loadBiorhythmData}
                icon="🔄"
              />
            </ActionPanel>
          }
        />
      </List>
    );
  }

  if (!biorhythmData) {
    return (
      <List>
        <List.EmptyView
          title="No Biorhythm Data"
          description="Unable to retrieve life wave consciousness patterns"
          icon="〰️"
        />
      </List>
    );
  }

  const cycles: BiorhythmCycle[] = [
    biorhythmData.physical,
    biorhythmData.emotional,
    biorhythmData.intellectual,
  ];

  return (
    <List>
      <List.Section title="〰️ Seimei no Nami (生命の波) - Life Wave Status">
        <SpiritualIndicator
          cycles={cycles}
          date={biorhythmData.target_date}
          showDetails={true}
        />

        <List.Item
          title="Complete Life Wave Analysis"
          subtitle="View detailed biorhythm consciousness report"
          icon="📊"
          actions={
            <ActionPanel>
              <Action
                title="Open Full Analysis"
                onAction={showDetailedView}
                icon="📋"
              />
              <Action
                title="Refresh Life Wave"
                onAction={loadBiorhythmData}
                icon="🔄"
              />
            </ActionPanel>
          }
        />

        <List.Item
          title="Energy Recommendations"
          subtitle="Spiritual guidance based on current life wave patterns"
          icon="💡"
          accessories={[
            {
              text: `${biorhythmData.recommendations.length} insights`,
              tooltip: "Available Recommendations",
            },
          ]}
          actions={
            <ActionPanel>
              <Action
                title="View Recommendations"
                onAction={showDetailedView}
                icon="💡"
              />
            </ActionPanel>
          }
        />
      </List.Section>
    </List>
  );
}
