// WitnessOS Raycast Extension - Kazuhana Numerology Command
// Number Flower Zanpakuto for numerological consciousness insights

import React, { useState, useEffect } from "react";
import { ActionPanel, Action, List, Detail, showToast, Toast, useNavigation } from "@raycast/api";
import { simpleAPI } from "./api/simple-client";
import { getZanpakutoName } from "./utils/spiritual-naming";
import { NumerologyResult, UserProfile } from "./types";

export default function KazuhanaNumerology() {
  const [loading, setLoading] = useState(true);
  const [numerologyData, setNumerologyData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { push } = useNavigation();

  // Load numerology data on component mount
  useEffect(() => {
    loadNumerologyData();
  }, []);

  /**
   * Load numerology calculation with automatic storage
   */
  async function loadNumerologyData() {
    try {
      setLoading(true);
      setError(null);

      await showToast({
        style: Toast.Style.Animated,
        title: "Activating Kazuhana...",
        message: "Channeling Number Flower consciousness...",
      });

      // Import storage function
      const { calculateWithStorage } = await import("./reading-storage");
      
      // Use calculateWithStorage to automatically store the reading
      const result = await calculateWithStorage(
        "numerology",
        "Kazuhana Numerology",
        {}, // Input parameters - will be populated by API
        { fullName: "User" } as UserProfile, // Basic user profile - actual data comes from API
        async () => {
          const apiResult = await simpleAPI.calculateNumerology();
          if (!apiResult.success) {
            throw new Error(apiResult.message || "Failed to calculate numerology");
          }
          return {
            engine: "numerology",
            data: apiResult.data,
            timestamp: new Date().toISOString()
          };
        }
      );

      setNumerologyData(result.data);
      await showToast({
        style: Toast.Style.Success,
        title: "Number Flower Activated!",
        message: "Numerology calculation complete & stored",
      });
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setError(errorMessage);
      await showToast({
        style: Toast.Style.Failure,
        title: "Kazuhana Activation Failed",
        message: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }

  /**
   * Show detailed numerology view
   */
  function showDetailedView() {
    if (!numerologyData) return;

    const markdown = generateNumerologyMarkdown(numerologyData);
    
    push(
      <Detail
        markdown={markdown}
        metadata={
          <Detail.Metadata>
            <Detail.Metadata.Label
              title="Zanpakuto Engine"
              text={getZanpakutoName("numerology")}
              icon="🌸"
            />
            <Detail.Metadata.Label
              title="Life Path Number"
              text={numerologyData.life_path.toString()}
              icon="🛤️"
            />
            <Detail.Metadata.Label
              title="Expression Number"
              text={numerologyData.expression.toString()}
              icon="✨"
            />
            <Detail.Metadata.Separator />
            <Detail.Metadata.Label
              title="Soul Urge"
              text={numerologyData.soul_urge.toString()}
              icon="💫"
            />
            <Detail.Metadata.Label
              title="Personality"
              text={numerologyData.personality.toString()}
              icon="🎭"
            />
            <Detail.Metadata.Label
              title="Birth Day"
              text={numerologyData.birth_day.toString()}
              icon="🎂"
            />
          </Detail.Metadata>
        }
        actions={
          <ActionPanel>
            <Action.CopyToClipboard
              title="Copy Numerology Report"
              content={markdown}
              icon="📋"
            />
            <Action
              title="Recalculate Numbers"
              onAction={loadNumerologyData}
              icon="🔄"
            />
          </ActionPanel>
        }
      />
    );
  }

  /**
   * Generate numerology markdown report
   */
  function generateNumerologyMarkdown(data: NumerologyResult): string {
    return `
# 🌸 Kazuhana (数花) - Number Flower Analysis

*The Number Flower Zanpakuto reveals the mystical patterns woven into your consciousness through the sacred language of numbers.*

## Core Numbers

### 🛤️ Life Path Number: ${data.life_path}
${data.life_path_description}

### ✨ Expression Number: ${data.expression}
${data.expression_description}

### 💫 Soul Urge Number: ${data.soul_urge}
${data.soul_urge_description}

### 🎭 Personality Number: ${data.personality}
${data.personality_description}

### 🎂 Birth Day Number: ${data.birth_day}
Your birth day number reveals the special gifts and talents you brought into this incarnation.

## Spiritual Synthesis

The Number Flower Zanpakuto has revealed the numerical consciousness patterns that guide your spiritual journey. These sacred numbers form the foundation of your soul's blueprint, each carrying specific vibrations and meanings that influence your path through life.

Your Life Path Number (${data.life_path}) represents your primary spiritual mission, while your Expression Number (${data.expression}) shows how you're meant to manifest your gifts in the world. The Soul Urge (${data.soul_urge}) reveals your deepest desires, and your Personality Number (${data.personality}) shows how others perceive your spiritual energy.

## Consciousness Guidance

Use these numerical insights to:
- Align with your natural spiritual rhythms
- Understand your soul's deeper purpose
- Navigate life challenges with numerical wisdom
- Enhance your consciousness development

---

*"Numbers are the sacred language through which the universe speaks to consciousness. Listen to their whispers, for they carry the secrets of your spiritual destiny."*

**Generated by Kazuhana (数花) - Number Flower Zanpakuto**
    `;
  }

  if (loading) {
    return (
      <List isLoading={true}>
        <List.EmptyView
          title="Activating Kazuhana..."
          description="The Number Flower Zanpakuto is channeling numerical consciousness energy..."
          icon="🌸"
        />
      </List>
    );
  }

  if (error) {
    return (
      <List>
        <List.Item
          title="Kazuhana Activation Failed"
          subtitle={error}
          icon="⚠️"
          actions={
            <ActionPanel>
              <Action
                title="Retry Activation"
                onAction={loadNumerologyData}
                icon="🔄"
              />
            </ActionPanel>
          }
        />
      </List>
    );
  }

  if (!numerologyData) {
    return (
      <List>
        <List.EmptyView
          title="No Numerology Data"
          description="Unable to retrieve numerical consciousness patterns"
          icon="🌸"
        />
      </List>
    );
  }

  return (
    <List>
      <List.Section title="🌸 Kazuhana (数花) - Number Flower Consciousness">
        <List.Item
          title={`Life Path: ${numerologyData.life_path}`}
          subtitle="Your primary spiritual mission and life purpose"
          icon="🛤️"
          actions={
            <ActionPanel>
              <Action
                title="View Detailed Analysis"
                onAction={showDetailedView}
                icon="👁️"
              />
              <Action.CopyToClipboard
                title="Copy Life Path Description"
                content={numerologyData.life_path_description}
              />
            </ActionPanel>
          }
        />

        <List.Item
          title={`Expression: ${numerologyData.expression}`}
          subtitle="How you manifest your gifts in the world"
          icon="✨"
          actions={
            <ActionPanel>
              <Action
                title="View Detailed Analysis"
                onAction={showDetailedView}
                icon="👁️"
              />
              <Action.CopyToClipboard
                title="Copy Expression Description"
                content={numerologyData.expression_description}
              />
            </ActionPanel>
          }
        />

        <List.Item
          title={`Soul Urge: ${numerologyData.soul_urge}`}
          subtitle="Your deepest spiritual desires and motivations"
          icon="💫"
          actions={
            <ActionPanel>
              <Action
                title="View Detailed Analysis"
                onAction={showDetailedView}
                icon="👁️"
              />
              <Action.CopyToClipboard
                title="Copy Soul Urge Description"
                content={numerologyData.soul_urge_description}
              />
            </ActionPanel>
          }
        />

        <List.Item
          title={`Personality: ${numerologyData.personality}`}
          subtitle="How others perceive your spiritual energy"
          icon="🎭"
          actions={
            <ActionPanel>
              <Action
                title="View Detailed Analysis"
                onAction={showDetailedView}
                icon="👁️"
              />
              <Action.CopyToClipboard
                title="Copy Personality Description"
                content={numerologyData.personality_description}
              />
            </ActionPanel>
          }
        />

        <List.Item
          title="Complete Numerology Report"
          subtitle="View full Number Flower consciousness analysis"
          icon="📊"
          actions={
            <ActionPanel>
              <Action
                title="Open Full Report"
                onAction={showDetailedView}
                icon="📋"
              />
              <Action
                title="Recalculate Numbers"
                onAction={loadNumerologyData}
                icon="🔄"
              />
            </ActionPanel>
          }
        />
      </List.Section>
    </List>
  );
}
