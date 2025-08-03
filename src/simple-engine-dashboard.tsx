/**
 * Simplified Engine Dashboard - Zero Authentication
 * Direct consciousness engine access with hardcoded admin profile
 */

import { List, ActionPanel, Action, Icon, Color, showToast, Toast, Detail, useNavigation } from "@raycast/api";
import { useState } from "react";
import { simpleAPI } from "./api/simple-client";
import { CONSCIOUSNESS_ENGINES } from "./types";

interface EngineItem {
  id: string;
  name: string;
  japaneseName: string;
  translation: string;
  description: string;
  icon: string;
  color: Color;
  lastUsed?: string;
}

interface EngineResult {
  engine: string;
  data: any;
  timestamp: string;
}

export default function SimpleEngineDashboard() {
  const [isLoading, setIsLoading] = useState(false);
  
  // Convert centralized engine definitions to local format
  const engines: EngineItem[] = Object.entries(CONSCIOUSNESS_ENGINES).map(([id, engine]) => ({
    id,
    name: `${engine.translation} Engine`,
    japaneseName: engine.japaneseName,
    translation: `${engine.kanji} (${engine.translation})`,
    description: `${engine.translation} consciousness analysis`,
    icon: engine.icon,
    color: engine.tier === "master" ? Color.Purple : engine.tier === "advanced" ? Color.Orange : Color.Blue
  }));
  
  const [engineStates, setEngineStates] = useState<EngineItem[]>(engines);

  const { push } = useNavigation();

  /**
   * Activate a consciousness engine with automatic storage
   */
  async function activateEngine(engineId: string) {
    setIsLoading(true);
    
    try {
      await showToast({
        style: Toast.Style.Animated,
        title: `Activating ${engineId}...`,
        message: "Channeling consciousness energy..."
      });

      // Import storage system
      const { calculateWithStorage } = await import("../reading-storage");

      // Use calculateWithStorage to automatically store the reading
      const { result } = await calculateWithStorage(
        engineId,
        { source: 'dashboard' },
        async () => {
          switch (engineId) {
            case "numerology":
              return await simpleAPI.calculateNumerology();
            case "biorhythm":
              return await simpleAPI.getBiorhythm();
            case "human_design":
              return await simpleAPI.getHumanDesign();
            case "tarot":
              return await simpleAPI.getTarotReading();
            case "iching":
              return await simpleAPI.getIChing();
            default:
              throw new Error(`Unknown engine: ${engineId}`);
          }
        }
      );

      // Update last used timestamp
      setEngineStates(prev => prev.map(engine => 
          engine.id === engineId 
            ? { ...engine, lastUsed: new Date().toLocaleTimeString() }
            : engine
        ));

      // Show result
      push(<EngineResultView result={result} />);

    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Engine Activation Failed",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      setIsLoading(false);
    }
  }

  /**
   * Activate all engines in batch with automatic storage
   */
  async function activateAllEngines() {
    setIsLoading(true);
    
    try {
      await showToast({
        style: Toast.Style.Animated,
        title: "Activating All Engines...",
        message: "Comprehensive consciousness synthesis"
      });

      // Import storage system
      const { calculateWithStorage } = await import("../reading-storage");

      const results = await Promise.all([
        calculateWithStorage("numerology", { source: 'batch' }, () => simpleAPI.calculateNumerology()),
        calculateWithStorage("biorhythm", { source: 'batch' }, () => simpleAPI.getBiorhythm()),
        calculateWithStorage("human_design", { source: 'batch' }, () => simpleAPI.getHumanDesign()),
        calculateWithStorage("tarot", { source: 'batch' }, () => simpleAPI.getTarotReading()),
        calculateWithStorage("iching", { source: 'batch' }, () => simpleAPI.getIChing())
      ]).then(results => results.map(r => r.result));

      // Update all timestamps
      setEngineStates(prev => prev.map(engine => ({
        ...engine,
        lastUsed: new Date().toLocaleTimeString()
      })));

      push(<BatchResultView results={results} />);

    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Batch Activation Failed",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Search consciousness engines..."
      actions={
        <ActionPanel>
          <Action
            title="Activate All Engines"
            onAction={activateAllEngines}
            icon="⚡"
            shortcut={{ modifiers: ["cmd"], key: "e" }}
          />
        </ActionPanel>
      }
    >
      {/* Profile Info */}
      <List.Section title="👑 Admin Profile Active">
        <List.Item
          title="Sheshnarayan Iyer"
          subtitle="Complete consciousness profile loaded for demonstration"
          icon="👑"
          accessories={[
            { text: "Demo Mode", icon: { source: Icon.Circle, tintColor: Color.Green } }
          ]}
        />
      </List.Section>

      {/* Consciousness Engines */}
      <List.Section title="⚔️ Consciousness Engines">
        {engineStates.map((engine) => (
          <List.Item
            key={engine.id}
            title={`${engine.japaneseName} (${engine.translation})`}
            subtitle={engine.description}
            icon={engine.icon}
            accessories={[
              ...(engine.lastUsed ? [{ text: `Last used: ${engine.lastUsed}` }] : []),
              { icon: { source: Icon.Circle, tintColor: Color.Green } }
            ]}
            actions={
              <ActionPanel>
                <Action
                  title={`Activate ${engine.name}`}
                  onAction={() => activateEngine(engine.id)}
                  icon={engine.icon}
                />
                <Action
                  title="Activate All Engines"
                  onAction={activateAllEngines}
                  icon="⚡"
                  shortcut={{ modifiers: ["cmd"], key: "e" }}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>

      {/* Quick Actions */}
      <List.Section title="⚡ Quick Actions">
        <List.Item
          title="Health Check"
          subtitle="Test API connectivity"
          icon="🔗"
          actions={
            <ActionPanel>
              <Action
                title="Run Health Check"
                onAction={async () => {
                  try {
                    await simpleAPI.healthCheck();
                    await showToast({
                      style: Toast.Style.Success,
                      title: "System Healthy",
                      message: "All engines ready for activation"
                    });
                  } catch (error) {
                    await showToast({
                      style: Toast.Style.Failure,
                      title: "Health Check Failed",
                      message: error instanceof Error ? error.message : "Unknown error"
                    });
                  }
                }}
                icon="🔗"
              />
            </ActionPanel>
          }
        />
      </List.Section>
    </List>
  );
}

/**
 * Single engine result view
 */
function EngineResultView({ result }: { result: EngineResult }) {
  const markdown = generateResultMarkdown(result);
  
  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard
            title="Copy Result"
            content={markdown}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Batch results view
 */
function BatchResultView({ results }: { results: EngineResult[] }) {
  const markdown = results.map(result => generateResultMarkdown(result)).join('\n\n---\n\n');
  
  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard
            title="Copy All Results"
            content={markdown}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Generate markdown for engine result
 */
function generateResultMarkdown(result: EngineResult): string {
  const { engine, data, timestamp } = result;

  // Safe engine name handling
  const engineName = engine || 'Unknown Engine';
  const safeTimestamp = timestamp || new Date().toISOString();

  let content = `# ${engineName.toUpperCase()} Results\n\n`;
  content += `*Generated: ${new Date(safeTimestamp).toLocaleString()}*\n\n`;

  // Format data based on engine type and actual API response structure
  if (data && data.formatted_output) {
    // Use the formatted output from the engine if available
    content += `## Engine Output\n\n`;
    content += data.formatted_output + '\n\n';

    if (data.recommendations && data.recommendations.length > 0) {
      content += `## Recommendations\n\n`;
      data.recommendations.forEach((rec: string, index: number) => {
        content += `${index + 1}. ${rec}\n`;
      });
      content += '\n';
    }
  } else if (engineName.toLowerCase() === 'numerology' && data) {
    content += `## Core Numbers\n\n`;
    content += `**Life Path:** ${data.life_path || 'N/A'} - ${data.life_path_description || 'No description'}\n\n`;
    content += `**Expression:** ${data.expression || 'N/A'} - ${data.expression_description || 'No description'}\n\n`;
    content += `**Soul Urge:** ${data.soul_urge || 'N/A'} - ${data.soul_urge_description || 'No description'}\n\n`;
  } else if (engineName.toLowerCase() === 'biorhythm' && data) {
    content += `## Energy Cycles\n\n`;
    content += `**Physical:** ${data.physical || 'N/A'}%\n`;
    content += `**Emotional:** ${data.emotional || 'N/A'}%\n`;
    content += `**Intellectual:** ${data.intellectual || 'N/A'}%\n`;
    content += `**Intuitive:** ${data.intuitive || 'N/A'}%\n\n`;
    content += `**Interpretation:** ${data.interpretation || 'No interpretation available'}\n\n`;
  } else {
    content += `## Results\n\n`;
    if (data) {
      content += `\`\`\`json\n${JSON.stringify(data, null, 2)}\n\`\`\`\n\n`;
    } else {
      content += `No data available for this engine.\n\n`;
    }
  }

  return content;
}
