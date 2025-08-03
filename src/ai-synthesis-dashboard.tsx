/**
 * AI Synthesis Dashboard - WitnessOS Raycast Extension
 * Advanced AI-powered consciousness synthesis and guidance
 */

import { List, ActionPanel, Action, Icon, Color, showToast, Toast, Detail, useNavigation, Form } from "@raycast/api";
import { useState, useEffect } from "react";
import { getReadingHistory, logAction } from "../reading-storage";
import { simpleAPI } from "./api/simple-client";
import type { ReadingRecord } from "../reading-storage";

interface SynthesisRequest {
  type: "daily_guidance" | "pattern_analysis" | "spiritual_forecast" | "custom_synthesis";
  engines: string[];
  timeRange: string;
  aiModel: string;
  creativity: string;
  focusArea: string;
  customPrompt?: string;
}

interface SynthesisResult {
  id: string;
  type: string;
  title: string;
  content: string;
  insights: string[];
  recommendations: string[];
  timestamp: string;
  engines_used: string[];
  ai_model: string;
}

export default function AISynthesisDashboard() {
  const [syntheses, setSyntheses] = useState<SynthesisResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [recentReadings, setRecentReadings] = useState<ReadingRecord[]>([]);
  
  const { push } = useNavigation();

  /**
   * Load recent readings for synthesis
   */
  async function loadRecentReadings() {
    try {
      const readings = await getReadingHistory({ 
        limit: 20, 
        timeRange: "7d",
        includeMetadata: true 
      });
      setRecentReadings(readings);
    } catch (error) {
      console.warn("Failed to load recent readings:", error);
    }
  }

  /**
   * Generate AI synthesis
   */
  async function generateSynthesis(request: SynthesisRequest) {
    setLoading(true);
    
    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "Generating AI Synthesis...",
        message: `Using ${request.aiModel} for consciousness analysis`
      });

      // Log synthesis start
      await logAction('ai_synthesis_started', {
        type: request.type,
        engines: request.engines,
        aiModel: request.aiModel,
        focusArea: request.focusArea
      });

      // Mock AI synthesis response for now
      const response = {
        success: true,
        data: {
          id: `synthesis_${Date.now()}`,
          type: request.type,
          title: `${request.type.replace('_', ' ').toUpperCase()} Analysis`,
          content: `AI-powered synthesis using ${request.engines.join(', ')} engines with ${request.aiModel} model.\n\nFocus Area: ${request.focusArea}\n\nThis is a demo synthesis result. The actual AI integration will provide detailed insights based on your consciousness readings.`,
          insights: [
            "Pattern recognition across multiple consciousness engines",
            "Personalized guidance based on your spiritual profile",
            "Actionable recommendations for growth"
          ],
          recommendations: [
            "Continue exploring the highlighted patterns",
            "Focus on the identified growth areas",
            "Regular practice of recommended techniques"
          ],
          timestamp: new Date().toISOString(),
          engines_used: request.engines,
          ai_model: request.aiModel
        }
      };

      if (response.success) {
        const synthesis: SynthesisResult = {
          id: response.data.id,
          type: response.data.type,
          title: response.data.title,
          content: response.data.content,
          insights: response.data.insights,
          recommendations: response.data.recommendations,
          timestamp: response.data.timestamp,
          engines_used: response.data.engines_used,
          ai_model: response.data.ai_model
        };

        setSyntheses(prev => [synthesis, ...prev]);

        await showToast({
          style: Toast.Style.Success,
          title: "Synthesis Complete",
          message: "AI consciousness analysis ready"
        });

        // Log successful synthesis
        await logAction('ai_synthesis_completed', {
          type: request.type,
          success: true,
          synthesisLength: synthesis.content.length,
          insightsCount: synthesis.insights.length
        });

        // Show the result
        push(<SynthesisDetailView synthesis={synthesis} />);

      } else {
        throw new Error("Synthesis failed");
      }

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      await showToast({
        style: Toast.Style.Failure,
        title: "Synthesis Failed",
        message: errorMessage
      });

      // Log failed synthesis
      await logAction('ai_synthesis_failed', {
        type: request.type,
        success: false,
        error: errorMessage
      });

    } finally {
      setLoading(false);
    }
  }

  /**
   * Load data on mount
   */
  useEffect(() => {
    loadRecentReadings();
  }, []);

  return (
    <List
      isLoading={loading}
      searchBarPlaceholder="Search AI syntheses..."
      actions={
        <ActionPanel>
          <Action
            title="Generate Daily Guidance"
            onAction={() => push(<SynthesisForm 
              type="daily_guidance" 
              onSubmit={generateSynthesis}
              recentReadings={recentReadings}
            />)}
            icon="🌅"
            shortcut={{ modifiers: ["cmd"], key: "d" }}
          />
          <Action
            title="Analyze Patterns"
            onAction={() => push(<SynthesisForm 
              type="pattern_analysis" 
              onSubmit={generateSynthesis}
              recentReadings={recentReadings}
            />)}
            icon="🔍"
            shortcut={{ modifiers: ["cmd"], key: "p" }}
          />
          <Action
            title="Spiritual Forecast"
            onAction={() => push(<SynthesisForm 
              type="spiritual_forecast" 
              onSubmit={generateSynthesis}
              recentReadings={recentReadings}
            />)}
            icon="🔮"
            shortcut={{ modifiers: ["cmd"], key: "f" }}
          />
          <Action
            title="Custom Synthesis"
            onAction={() => push(<SynthesisForm 
              type="custom_synthesis" 
              onSubmit={generateSynthesis}
              recentReadings={recentReadings}
            />)}
            icon="✨"
            shortcut={{ modifiers: ["cmd"], key: "c" }}
          />
        </ActionPanel>
      }
    >
      {/* Quick Actions */}
      <List.Section title="🤖 AI Consciousness Services">
        <List.Item
          title="🌅 Daily Guidance"
          subtitle="AI-powered spiritual guidance for today's journey"
          icon="🌅"
          accessories={[{ text: "GPT-4 • Claude • Gemini" }]}
          actions={
            <ActionPanel>
              <Action
                title="Generate Daily Guidance"
                onAction={() => push(<SynthesisForm 
                  type="daily_guidance" 
                  onSubmit={generateSynthesis}
                  recentReadings={recentReadings}
                />)}
                icon="🌅"
              />
            </ActionPanel>
          }
        />
        
        <List.Item
          title="🔍 Pattern Analysis"
          subtitle="Discover hidden patterns in your consciousness readings"
          icon="🔍"
          accessories={[{ text: `${recentReadings.length} readings available` }]}
          actions={
            <ActionPanel>
              <Action
                title="Analyze Patterns"
                onAction={() => push(<SynthesisForm 
                  type="pattern_analysis" 
                  onSubmit={generateSynthesis}
                  recentReadings={recentReadings}
                />)}
                icon="🔍"
              />
            </ActionPanel>
          }
        />

        <List.Item
          title="🔮 Spiritual Forecast"
          subtitle="AI predictions for your spiritual evolution"
          icon="🔮"
          accessories={[{ text: "7-day • 30-day • 90-day" }]}
          actions={
            <ActionPanel>
              <Action
                title="Generate Forecast"
                onAction={() => push(<SynthesisForm 
                  type="spiritual_forecast" 
                  onSubmit={generateSynthesis}
                  recentReadings={recentReadings}
                />)}
                icon="🔮"
              />
            </ActionPanel>
          }
        />

        <List.Item
          title="✨ Custom Synthesis"
          subtitle="Create personalized AI consciousness analysis"
          icon="✨"
          accessories={[{ text: "Custom prompts supported" }]}
          actions={
            <ActionPanel>
              <Action
                title="Create Custom Synthesis"
                onAction={() => push(<SynthesisForm 
                  type="custom_synthesis" 
                  onSubmit={generateSynthesis}
                  recentReadings={recentReadings}
                />)}
                icon="✨"
              />
            </ActionPanel>
          }
        />
      </List.Section>

      {/* Recent Syntheses */}
      {syntheses.length > 0 && (
        <List.Section title="📚 Recent AI Syntheses">
          {syntheses.map((synthesis) => (
            <List.Item
              key={synthesis.id}
              title={synthesis.title}
              subtitle={`${synthesis.type.replace('_', ' ')} • ${synthesis.ai_model} • ${synthesis.engines_used.length} engines`}
              icon={getSynthesisIcon(synthesis.type)}
              accessories={[
                { text: new Date(synthesis.timestamp).toLocaleDateString() },
                { icon: { source: Icon.Circle, tintColor: Color.Green } }
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title="View Synthesis"
                    onAction={() => push(<SynthesisDetailView synthesis={synthesis} />)}
                    icon={Icon.Eye}
                  />
                  <Action.CopyToClipboard
                     title="Copy Content"
                     content={synthesis.content}
                     icon={Icon.Clipboard}
                     shortcut={{ modifiers: ["cmd"], key: "c" }}
                   />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      )}

      {/* Empty State */}
      {syntheses.length === 0 && (
        <List.Section title="🌟 Start AI-Powered Analysis">
          <List.Item
            title="No syntheses yet"
            subtitle="Generate your first AI consciousness analysis to begin deeper spiritual insights"
            icon="🚀"
            actions={
              <ActionPanel>
                <Action
                  title="Generate Daily Guidance"
                  onAction={() => push(<SynthesisForm 
                    type="daily_guidance" 
                    onSubmit={generateSynthesis}
                    recentReadings={recentReadings}
                  />)}
                  icon="🌅"
                />
              </ActionPanel>
            }
          />
        </List.Section>
      )}
    </List>
  );
}

/**
 * Get synthesis type icon
 */
function getSynthesisIcon(type: string): string {
  const icons: Record<string, string> = {
    daily_guidance: "🌅",
    pattern_analysis: "🔍", 
    spiritual_forecast: "🔮",
    custom_synthesis: "✨"
  };
  return icons[type] || "🤖";
}

/**
 * Synthesis Form Component
 */
function SynthesisForm({ 
  type, 
  onSubmit, 
  recentReadings 
}: { 
  type: string;
  onSubmit: (request: SynthesisRequest) => void;
  recentReadings: ReadingRecord[];
}) {
  const [engines, setEngines] = useState<string[]>(["numerology", "biorhythm", "tarot"]);
  const [timeRange, setTimeRange] = useState("7d");
  const [aiModel, setAiModel] = useState("openai/gpt-4");
  const [creativity, setCreativity] = useState("1.0");
  const [focusArea, setFocusArea] = useState("spiritual");
  const [customPrompt, setCustomPrompt] = useState("");

  const availableEngines = [
    { id: "numerology", name: "Numerology (Kazuhana)" },
    { id: "biorhythm", name: "Biorhythm (Seimei no Nami)" },
    { id: "human_design", name: "Human Design (Tamashii no Sekkei)" },
    { id: "tarot", name: "Tarot (Mirai no Kagami)" },
    { id: "iching", name: "I-Ching (Kodai no Koe)" }
  ];

  function handleSubmit() {
    const request: SynthesisRequest = {
      type: type as any,
      engines,
      timeRange,
      aiModel,
      creativity,
      focusArea,
      customPrompt: type === "custom_synthesis" ? customPrompt : undefined
    };
    onSubmit(request);
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action
            title={`Generate ${type.replace('_', ' ').toUpperCase()}`}
            onAction={handleSubmit}
            icon="🤖"
          />
        </ActionPanel>
      }
    >
      <Form.TagPicker
        id="engines"
        title="Consciousness Engines"
        value={engines}
        onChange={setEngines}
      >
        {availableEngines.map((engine) => (
          <Form.TagPicker.Item
            key={engine.id}
            value={engine.id}
            title={engine.name}
          />
        ))}
      </Form.TagPicker>

      <Form.Dropdown
        id="timeRange"
        title="Time Range"
        value={timeRange}
        onChange={setTimeRange}
      >
        <Form.Dropdown.Item value="7d" title="Last 7 Days" />
        <Form.Dropdown.Item value="30d" title="Last 30 Days" />
        <Form.Dropdown.Item value="90d" title="Last 90 Days" />
      </Form.Dropdown>

      <Form.Dropdown
        id="aiModel"
        title="AI Model"
        value={aiModel}
        onChange={setAiModel}
      >
        <Form.Dropdown.Item value="openai/gpt-4" title="GPT-4 (Balanced)" />
        <Form.Dropdown.Item value="anthropic/claude-3-sonnet" title="Claude 3 Sonnet (Thoughtful)" />
        <Form.Dropdown.Item value="google/gemini-pro" title="Gemini Pro (Creative)" />
      </Form.Dropdown>

      <Form.Dropdown
        id="creativity"
        title="Creativity Level"
        value={creativity}
        onChange={setCreativity}
      >
        <Form.Dropdown.Item value="0.5" title="Focused (0.5)" />
        <Form.Dropdown.Item value="1.0" title="Balanced (1.0)" />
        <Form.Dropdown.Item value="1.5" title="Creative (1.5)" />
        <Form.Dropdown.Item value="2.0" title="Mystical (2.0)" />
      </Form.Dropdown>

      <Form.Dropdown
        id="focusArea"
        title="Focus Area"
        value={focusArea}
        onChange={setFocusArea}
      >
        <Form.Dropdown.Item value="spiritual" title="Spiritual Growth" />
        <Form.Dropdown.Item value="career" title="Career & Purpose" />
        <Form.Dropdown.Item value="relationships" title="Relationships" />
        <Form.Dropdown.Item value="health" title="Health & Wellness" />
        <Form.Dropdown.Item value="creativity" title="Creativity & Expression" />
      </Form.Dropdown>

      {type === "custom_synthesis" && (
        <Form.TextArea
          id="customPrompt"
          title="Custom Prompt"
          placeholder="Describe what specific insights you're seeking..."
          value={customPrompt}
          onChange={setCustomPrompt}
        />
      )}

      <Form.Description text={`Available readings: ${recentReadings.length} from the selected time range`} />
    </Form>
  );
}

/**
 * Synthesis Detail View
 */
function SynthesisDetailView({ synthesis }: { synthesis: SynthesisResult }) {
  const markdown = `
# ${synthesis.title}

*Generated: ${new Date(synthesis.timestamp).toLocaleString()}*
*AI Model: ${synthesis.ai_model}*
*Engines: ${synthesis.engines_used.join(', ')}*

## Synthesis

${synthesis.content}

${synthesis.insights.length > 0 ? `
## Key Insights

${synthesis.insights.map((insight, index) => `${index + 1}. ${insight}`).join('\n')}
` : ''}

${synthesis.recommendations.length > 0 ? `
## Recommendations

${synthesis.recommendations.map((rec, index) => `${index + 1}. ${rec}`).join('\n')}
` : ''}

---

*AI-powered consciousness analysis by WitnessOS*
  `;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard
            title="Copy Synthesis"
            content={markdown}
          />
        </ActionPanel>
      }
    />
  );
}
