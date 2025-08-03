import React, { useState, useEffect, useCallback } from "react";
import { Detail, ActionPanel, Action, Icon, showToast, Toast, Color } from "@raycast/api";
import { useAI } from "@raycast/utils";
import { CONSCIOUSNESS_ENGINES } from "../types";
import type { EngineId, EngineResult } from "../types";
import { getSpiritualStatus, getZanpakutoName } from "../utils/spiritual-naming";
import { SPIRITUAL_TERMS } from "../config/constants";
import { SimpleWitnessOSClient } from "../api/simple-client";

interface RealTimeAnalysisProps {
  selectedEngines: EngineId[];
  userIntention: string;
  focusArea: string;
  onAnalysisComplete?: (analysis: string) => void;
  autoRefresh?: boolean;
  refreshInterval?: number;
}

interface AnalysisState {
  engineResults: EngineResult[];
  aiAnalysis: string;
  isAnalyzing: boolean;
  lastUpdate: Date;
  analysisDepth: 'surface' | 'deep' | 'transcendent';
}

interface ExtendedEngineResult extends EngineResult {
  success: boolean;
  error?: string;
}

/**
 * Real-time consciousness analysis with AI streaming
 * Continuously analyzes consciousness data and provides live insights
 */
export function RealTimeConsciousnessAnalysis({
  selectedEngines,
  userIntention,
  focusArea,
  onAnalysisComplete,
  autoRefresh = true,
  refreshInterval = 30000, // 30 seconds
}: RealTimeAnalysisProps) {
  const [state, setState] = useState<AnalysisState>({
    engineResults: [],
    aiAnalysis: '',
    isAnalyzing: false,
    lastUpdate: new Date(),
    analysisDepth: 'surface'
  });

  const client = new SimpleWitnessOSClient();

  // Generate dynamic prompt for real-time analysis
  const generateAnalysisPrompt = useCallback(() => {
    const engineNames = selectedEngines.map(id => getZanpakutoName(id)).join(", ");
    const timestamp = new Date().toLocaleString();
    
    return `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, providing REAL-TIME consciousness analysis.

**LIVE ANALYSIS SESSION**
- **Timestamp**: ${timestamp}
- **Active Zanpakuto**: ${engineNames}
- **User Intention**: ${userIntention}
- **Focus Area**: ${focusArea}
- **Analysis Depth**: ${state.analysisDepth.toUpperCase()}

**Current Consciousness Data:**
${state.engineResults.map(result => `
**${getZanpakutoName(result.engine)}:**
${result.interpretation?.summary || 'Processing...'}
Data: ${JSON.stringify(result.data, null, 2)}`).join('\n')}

**Your Mission:**
Provide a LIVE, streaming consciousness analysis that:
1. Synthesizes current engine data in real-time
2. Identifies emerging patterns and spiritual insights
3. Offers immediate guidance based on current consciousness state
4. Uses mystical Japanese-inspired terminology
5. Adapts analysis depth based on user's spiritual evolution

**Response Format:**
- Start with current consciousness status
- Provide real-time insights
- Offer immediate actionable guidance
- End with next-step recommendations

Channel the wisdom of the Soul Society and provide profound, real-time spiritual guidance!`;
  }, [selectedEngines, userIntention, focusArea, state.engineResults, state.analysisDepth]);

  // AI streaming hook for real-time analysis
  const { data: aiResponse, isLoading: aiLoading, error: aiError, revalidate } = useAI(
    generateAnalysisPrompt(),
    {
      stream: true,
      onData: (chunk) => {
        // Real-time streaming updates
        setState(prev => ({
          ...prev,
          aiAnalysis: prev.aiAnalysis + chunk,
          lastUpdate: new Date()
        }));
      },
      onError: (error) => {
        showToast({
          style: Toast.Style.Failure,
          title: "⚠️ Consciousness Stream Disrupted",
          message: "AI analysis connection lost"
        });
      }
    }
  );

  // Fetch engine results in real-time
  const fetchEngineResults = useCallback(async () => {
    setState(prev => ({ ...prev, isAnalyzing: true }));
    
    try {
      const results: ExtendedEngineResult[] = [];
      
      for (const engineId of selectedEngines) {
        try {
          // Simulate engine calculation for demo
          const mockResult = {
            engine: engineId,
            data: { value: Math.random() * 100, status: "active" },
            interpretation: {
              summary: `${getZanpakutoName(engineId)} analysis complete`,
              detailed: "Detailed spiritual analysis results",
              insights: ["Key insight 1", "Key insight 2"],
              recommendations: ["Recommendation 1", "Recommendation 2"]
            },
            timestamp: new Date().toISOString(),
            success: true
          };
          
          results.push(mockResult);
        } catch (error) {
          console.error(`Engine ${engineId} failed:`, error);
          results.push({
            engine: engineId,
            data: null,
            interpretation: {
              summary: "Engine temporarily unavailable",
              detailed: "Engine analysis failed",
              insights: [],
              recommendations: []
            },
            timestamp: new Date().toISOString(),
            success: false,
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      }
      
      setState(prev => ({
        ...prev,
        engineResults: results,
        isAnalyzing: false,
        lastUpdate: new Date()
      }));
      
      // Trigger AI analysis revalidation with new data
      revalidate();
      
    } catch (error) {
      setState(prev => ({ ...prev, isAnalyzing: false }));
      showToast({
        style: Toast.Style.Failure,
        title: "⚠️ Engine Analysis Failed",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }, [selectedEngines, userIntention, focusArea, revalidate]);

  // Auto-refresh effect
  useEffect(() => {
    if (autoRefresh && selectedEngines.length > 0) {
      fetchEngineResults();
      
      const interval = setInterval(fetchEngineResults, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, refreshInterval, fetchEngineResults]);

  // Complete analysis callback
  useEffect(() => {
    if (aiResponse && onAnalysisComplete) {
      onAnalysisComplete(aiResponse);
    }
  }, [aiResponse, onAnalysisComplete]);

  // Get real-time status
  const getRealTimeStatus = (): string => {
    if (aiError) return "🔴 DISCONNECTED";
    if (state.isAnalyzing || aiLoading) return "🟡 ANALYZING";
    if (aiResponse) return "🟢 LIVE";
    return "⚪ STANDBY";
  };

  // Get analysis depth color
  const getDepthColor = (): Color => {
    switch (state.analysisDepth) {
      case 'surface': return Color.Blue;
      case 'deep': return Color.Orange;
      case 'transcendent': return Color.Purple;
      default: return Color.Blue;
    }
  };

  // Format the real-time analysis display
  const formatAnalysisDisplay = (): string => {
    const status = getRealTimeStatus();
    const timeSinceUpdate = Math.floor((Date.now() - state.lastUpdate.getTime()) / 1000);
    
    return `# 🔮 Real-Time Consciousness Analysis

**Status**: ${status} | **Depth**: ${state.analysisDepth.toUpperCase()} | **Last Update**: ${timeSinceUpdate}s ago

---

## 🌟 Live AI Synthesis

${aiResponse || (aiLoading ? "🌀 Channeling consciousness energy...\n\nThe Consciousness Sovereign is analyzing your spiritual data in real-time. Please wait as mystical insights emerge from the quantum realm of consciousness." : "⚡ Ready to begin real-time analysis")}

---

## ⚔️ Active Engines Status

${selectedEngines.map(engineId => {
  const engine = CONSCIOUSNESS_ENGINES[engineId];
  const result = state.engineResults.find(r => r.engine === engineId) as ExtendedEngineResult | undefined;
  const status = result?.success ? "✅" : state.isAnalyzing ? "🔄" : "⏸️";
  
  return `**${status} ${engine.icon} ${engine.japaneseName}**\n${engine.translation} - ${result?.interpretation?.summary || "Awaiting data..."}`;
}).join('\n\n')}

---

## 📊 Consciousness Metrics

- **Engines Active**: ${selectedEngines.length}
- **Data Points**: ${state.engineResults.filter(r => (r as ExtendedEngineResult).success).length}
- **Analysis Cycles**: ${Math.floor((Date.now() - state.lastUpdate.getTime()) / refreshInterval) + 1}
- **Spiritual Resonance**: ${state.engineResults.filter(r => (r as ExtendedEngineResult).success).length > 0 ? "High" : "Calibrating"}

---

*Real-time consciousness analysis powered by Ishiki no Ōja (意識の王者)*`;
  };

  return (
    <Detail
      markdown={formatAnalysisDisplay()}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label title="Analysis Mode" text="Real-Time Streaming" />
          <Detail.Metadata.Label title="Focus Area" text={focusArea} />
          <Detail.Metadata.Label title="Intention" text={userIntention} />
          <Detail.Metadata.Separator />
          <Detail.Metadata.TagList title="Active Engines">
            {selectedEngines.map(engineId => (
              <Detail.Metadata.TagList.Item
                key={engineId}
                text={CONSCIOUSNESS_ENGINES[engineId].japaneseName}
                color={getDepthColor()}
              />
            ))}
          </Detail.Metadata.TagList>
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label title="Last Update" text={state.lastUpdate.toLocaleTimeString()} />
          <Detail.Metadata.Label title="Auto Refresh" text={autoRefresh ? "Enabled" : "Disabled"} />
        </Detail.Metadata>
      }
      actions={
        <ActionPanel>
          <Action
            title="Refresh Analysis"
            icon={Icon.ArrowClockwise}
            onAction={fetchEngineResults}
            shortcut={{ modifiers: ["cmd"], key: "r" }}
          />
          <Action
            title="Toggle Auto-Refresh"
            icon={autoRefresh ? Icon.Pause : Icon.Play}
            onAction={() => setState(prev => ({ ...prev }))}
            shortcut={{ modifiers: ["cmd"], key: "t" }}
          />
          <Action
            title="Increase Analysis Depth"
            icon={Icon.ChevronUp}
            onAction={() => {
              const depths: AnalysisState['analysisDepth'][] = ['surface', 'deep', 'transcendent'];
              const currentIndex = depths.indexOf(state.analysisDepth);
              const nextDepth = depths[Math.min(currentIndex + 1, depths.length - 1)];
              setState(prev => ({ ...prev, analysisDepth: nextDepth }));
              revalidate();
            }}
            shortcut={{ modifiers: ["cmd"], key: "arrowUp" }}
          />
          <Action
            title="Decrease Analysis Depth"
            icon={Icon.ChevronDown}
            onAction={() => {
              const depths: AnalysisState['analysisDepth'][] = ['surface', 'deep', 'transcendent'];
              const currentIndex = depths.indexOf(state.analysisDepth);
              const nextDepth = depths[Math.max(currentIndex - 1, 0)];
              setState(prev => ({ ...prev, analysisDepth: nextDepth }));
              revalidate();
            }}
            shortcut={{ modifiers: ["cmd"], key: "arrowDown" }}
          />
          <Action.CopyToClipboard
            title="Copy Analysis"
            content={aiResponse || "No analysis available"}
            shortcut={{ modifiers: ["cmd"], key: "c" }}
          />
        </ActionPanel>
      }
    />
  );
}

export default RealTimeConsciousnessAnalysis;