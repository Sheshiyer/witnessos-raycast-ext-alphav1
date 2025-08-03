import React, { useState } from "react";
import { List, ActionPanel, Action, Icon, Form, useNavigation, showToast, Toast } from "@raycast/api";
import { CONSCIOUSNESS_ENGINES } from "./types";
import type { EngineId } from "./types";
import { RealTimeConsciousnessAnalysis } from "./components/RealTimeConsciousnessAnalysis";
import { FOCUS_AREAS } from "./config/constants";
import { SpiritualErrorBoundary } from "./components/ErrorBoundary";

interface StreamFormValues {
  intention: string;
  focusArea: string;
  selectedEngines: EngineId[];
  refreshInterval: string;
}

/**
 * Real-Time Consciousness Stream Command
 * Provides live AI-powered consciousness analysis with streaming updates
 */
function RealTimeConsciousnessStreamComponent() {
  const [isConfigured, setIsConfigured] = useState(false);
  const [streamConfig, setStreamConfig] = useState<StreamFormValues | null>(null);
  const { push } = useNavigation();

  const handleStartStream = (values: StreamFormValues) => {
    if (values.selectedEngines.length === 0) {
      showToast({
        style: Toast.Style.Failure,
        title: "⚠️ No Engines Selected",
        message: "Please select at least one consciousness engine"
      });
      return;
    }

    setStreamConfig(values);
    setIsConfigured(true);

    // Navigate to real-time analysis view
    push(
      <RealTimeConsciousnessAnalysis
        selectedEngines={values.selectedEngines}
        userIntention={values.intention}
        focusArea={values.focusArea}
        autoRefresh={true}
        refreshInterval={parseInt(values.refreshInterval) * 1000}
        onAnalysisComplete={(analysis) => {
          showToast({
            style: Toast.Style.Success,
            title: "🌟 Analysis Updated",
            message: "Real-time consciousness insights refreshed"
          });
        }}
      />
    );
  };

  const handleQuickStart = (preset: 'spiritual' | 'daily' | 'deep') => {
    const presets = {
      spiritual: {
        intention: "Provide spiritual guidance for my current life situation",
        focusArea: "spiritual",
        selectedEngines: ["tarot", "iching", "chakra_analysis"] as EngineId[],
        refreshInterval: "30"
      },
      daily: {
        intention: "Give me insights for today's energy and opportunities",
        focusArea: "general",
        selectedEngines: ["numerology", "biorhythm", "tarot"] as EngineId[],
        refreshInterval: "60"
      },
      deep: {
        intention: "Provide deep consciousness analysis and life purpose insights",
        focusArea: "spiritual",
        selectedEngines: ["human_design", "gene_keys", "vedic_astrology", "ai_synthesis"] as EngineId[],
        refreshInterval: "120"
      }
    };

    handleStartStream(presets[preset]);
  };

  if (isConfigured && streamConfig) {
    return (
      <RealTimeConsciousnessAnalysis
        selectedEngines={streamConfig.selectedEngines}
        userIntention={streamConfig.intention}
        focusArea={streamConfig.focusArea}
        autoRefresh={true}
        refreshInterval={parseInt(streamConfig.refreshInterval) * 1000}
      />
    );
  }

  return (
    <List>
      <List.Section title="🌊 Quick Start Presets">
        <List.Item
          title="🙏 Spiritual Guidance Stream"
          subtitle="Tarot, I-Ching, Chakra Analysis • 30s refresh"
          icon="🔮"
          accessories={[{ text: "Recommended" }]}
          actions={
            <ActionPanel>
              <Action
                title="Start Spiritual Stream"
                icon={Icon.Play}
                onAction={() => handleQuickStart('spiritual')}
              />
            </ActionPanel>
          }
        />
        <List.Item
          title="☀️ Daily Energy Stream"
          subtitle="Numerology, Biorhythm, Tarot • 60s refresh"
          icon="🌅"
          accessories={[{ text: "Popular" }]}
          actions={
            <ActionPanel>
              <Action
                title="Start Daily Stream"
                icon={Icon.Play}
                onAction={() => handleQuickStart('daily')}
              />
            </ActionPanel>
          }
        />
        <List.Item
          title="🧬 Deep Consciousness Stream"
          subtitle="Human Design, Gene Keys, Vedic, AI • 2min refresh"
          icon="👑"
          accessories={[{ text: "Advanced" }]}
          actions={
            <ActionPanel>
              <Action
                title="Start Deep Stream"
                icon={Icon.Play}
                onAction={() => handleQuickStart('deep')}
              />
            </ActionPanel>
          }
        />
      </List.Section>

      <List.Section title="⚙️ Custom Configuration">
        <List.Item
          title="🎛️ Custom Stream Setup"
          subtitle="Configure your own real-time analysis parameters"
          icon={Icon.Gear}
          actions={
            <ActionPanel>
              <Action.Push
                title="Configure Custom Stream"
                icon={Icon.Gear}
                target={<StreamConfigurationForm onSubmit={handleStartStream} />}
              />
            </ActionPanel>
          }
        />
      </List.Section>

      <List.Section title="📊 Available Engines">
        {Object.entries(CONSCIOUSNESS_ENGINES).map(([id, engine]) => (
          <List.Item
            key={id}
            title={`${engine.icon} ${engine.japaneseName}`}
            subtitle={`${engine.translation} • ${engine.tier} tier`}
            accessories={[
              { text: engine.tier },
              { 
                tag: {
                  value: engine.tier,
                  color: engine.tier === "master" ? "#8A2BE2" : engine.tier === "advanced" ? "#FFD700" : "#4A90E2"
                }
              }
            ]}
          />
        ))}
      </List.Section>
    </List>
  );
}

/**
 * Stream Configuration Form Component
 */
function StreamConfigurationForm({ onSubmit }: { onSubmit: (values: StreamFormValues) => void }) {
  const [selectedEngines, setSelectedEngines] = useState<EngineId[]>([]);

  const handleSubmit = (values: any) => {
    onSubmit({
      ...values,
      selectedEngines
    });
  };

  const toggleEngine = (engineId: EngineId) => {
    setSelectedEngines(prev => 
      prev.includes(engineId)
        ? prev.filter(id => id !== engineId)
        : [...prev, engineId]
    );
  };

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Start Real-Time Stream"
            icon={Icon.Play}
            onSubmit={handleSubmit}
          />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="intention"
        title="Spiritual Intention"
        placeholder="What guidance or insights are you seeking?"
        defaultValue="Provide real-time consciousness insights for my spiritual journey"
      />
      
      <Form.Dropdown
        id="focusArea"
        title="Focus Area"
        defaultValue="general"
      >
        {FOCUS_AREAS.map(area => (
          <Form.Dropdown.Item
            key={area.id}
            value={area.id}
            title={`${area.icon} ${area.name}`}
          />
        ))}
      </Form.Dropdown>

      <Form.Dropdown
        id="refreshInterval"
        title="Refresh Interval"
        defaultValue="30"
      >
        <Form.Dropdown.Item value="15" title="⚡ 15 seconds (High frequency)" />
        <Form.Dropdown.Item value="30" title="🔄 30 seconds (Recommended)" />
        <Form.Dropdown.Item value="60" title="⏰ 1 minute (Balanced)" />
        <Form.Dropdown.Item value="120" title="🕐 2 minutes (Contemplative)" />
        <Form.Dropdown.Item value="300" title="🧘 5 minutes (Meditative)" />
      </Form.Dropdown>

      <Form.Separator />
      
      <Form.Description text="Select Consciousness Engines for Real-Time Analysis" />
      
      {Object.entries(CONSCIOUSNESS_ENGINES).map(([id, engine]) => (
        <Form.Checkbox
          key={id}
          id={`engine_${id}`}
          title={`${engine.icon} ${engine.japaneseName}`}
          label={`${engine.translation} (${engine.tier} tier)`}
          value={selectedEngines.includes(id as EngineId)}
          onChange={(checked) => {
            if (checked) {
              toggleEngine(id as EngineId);
            } else {
              toggleEngine(id as EngineId);
            }
          }}
        />
      ))}
      
      <Form.Description 
        text={`Selected: ${selectedEngines.length} engines • Real-time AI streaming will synthesize insights from all selected engines`}
      />
    </Form>
  );
}

/**
 * Main real-time consciousness stream wrapped with error boundary
 */
export default function RealTimeConsciousnessStream() {
  return (
    <SpiritualErrorBoundary
      onError={(error, errorInfo) => {
        console.error("Real-time stream error:", error, errorInfo);
        showToast({
          style: Toast.Style.Failure,
          title: "Stream Error",
          message: "Real-time consciousness stream encountered an error"
        });
      }}
      maxRetries={3}
    >
      <RealTimeConsciousnessStreamComponent />
    </SpiritualErrorBoundary>
  );
}