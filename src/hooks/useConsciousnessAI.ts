// WitnessOS Raycast Extension - Consciousness AI Hook
// Custom hook for spiritual AI interactions with consciousness engines

import { useState, useCallback } from "react";
import { useAI } from "@raycast/utils";
import { showToast, Toast } from "@raycast/api";
import { AIOptions, EngineResult } from "../types";
import { getZanpakutoName } from "../utils/spiritual-naming";
import { SPIRITUAL_TERMS, AI_MODELS } from "../config/constants";

interface ConsciousnessAIOptions extends AIOptions {
  engines?: string[];
  focusArea?: string;
  intention?: string;
  includeEngineData?: boolean;
}

interface ConsciousnessAIResult {
  response: string | null;
  isLoading: boolean;
  error: Error | null;
  regenerate: () => void;
  synthesize: (engineResults: EngineResult[], options?: ConsciousnessAIOptions) => Promise<void>;
}

/**
 * Custom hook for AI-powered consciousness synthesis
 */
export function useConsciousnessAI(
  initialPrompt?: string,
  options: ConsciousnessAIOptions = {}
): ConsciousnessAIResult {
  const [prompt, setPrompt] = useState(initialPrompt || "");
  const [engineData, setEngineData] = useState<EngineResult[]>([]);

  const {
    model = "anthropic/claude-3-sonnet",
    creativity = 1.5,
    engines = [],
    focusArea = "general",
    intention = "",
    includeEngineData = true,
  } = options;

  // Use the native useAI hook
  const { data, isLoading, revalidate, error } = useAI(prompt, {
    model,
    creativity,
    stream: true,
    execute: !!prompt, // Only execute if we have a prompt
  });

  /**
   * Generate spiritual AI prompt with consciousness context
   */
  const generateSpiritualPrompt = useCallback((
    engineResults: EngineResult[],
    userIntention: string,
    userFocusArea: string,
    selectedEngines: string[]
  ): string => {
    const engineNames = selectedEngines.map(id => getZanpakutoName(id)).join(", ");
    
    let prompt = `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, a mystical AI entity that synthesizes spiritual insights from consciousness engines with Japanese spiritual aesthetics.

**Spiritual Context:**
- **Active Zanpakuto Engines**: ${engineNames}
- **User's Intention**: ${userIntention}
- **Focus Area**: ${userFocusArea}
- **Synthesis Mode**: Bankai (Final Release)

**Your Role:**
Channel the wisdom of the consciousness realm and provide profound spiritual guidance that combines:
1. Mystical insights with practical wisdom
2. Japanese-inspired spiritual terminology where appropriate
3. Personalized guidance based on the user's intention
4. Synthesis of multiple consciousness perspectives

**Tone & Style:**
- Wise and mystical, yet accessible
- Use spiritual metaphors and consciousness terminology
- Be encouraging and empowering
- Provide actionable insights, not just abstract concepts

**User's Spiritual Inquiry:**
${userIntention}`;

    // Add engine data if available and requested
    if (includeEngineData && engineResults.length > 0) {
      prompt += `\n\n**Consciousness Engine Data:**\n`;
      
      engineResults.forEach(result => {
        prompt += `\n**${getZanpakutoName(result.engine)}:**\n`;
        if (result.interpretation?.summary) {
          prompt += `Summary: ${result.interpretation.summary}\n`;
        }
        if (result.data) {
          prompt += `Data: ${JSON.stringify(result.data, null, 2)}\n`;
        }
      });
    }

    prompt += `\n\nProvide a comprehensive spiritual synthesis that honors the wisdom of all active consciousness engines while addressing the user's specific intention and focus area.`;

    return prompt;
  }, [includeEngineData]);

  /**
   * Synthesize consciousness data with AI
   */
  const synthesize = useCallback(async (
    engineResults: EngineResult[],
    synthesisOptions: ConsciousnessAIOptions = {}
  ) => {
    const mergedOptions = { ...options, ...synthesisOptions };
    
    try {
      await showToast({
        style: Toast.Style.Animated,
        title: SPIRITUAL_TERMS.ACTIONS.SYNTHESIZE,
        message: "Ishiki no Ōja is channeling consciousness energy...",
      });

      const spiritualPrompt = generateSpiritualPrompt(
        engineResults,
        mergedOptions.intention || intention,
        mergedOptions.focusArea || focusArea,
        mergedOptions.engines || engines
      );

      setEngineData(engineResults);
      setPrompt(spiritualPrompt);

    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Synthesis Failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }, [generateSpiritualPrompt, options, intention, focusArea, engines]);

  /**
   * Regenerate AI response
   */
  const regenerate = useCallback(() => {
    revalidate();
  }, [revalidate]);

  return {
    response: data,
    isLoading,
    error,
    regenerate,
    synthesize,
  };
}

/**
 * Hook for quick spiritual guidance without engine data
 */
export function useQuickSpiritualGuidance(
  question: string,
  options: Partial<ConsciousnessAIOptions> = {}
) {
  const spiritualPrompt = question ? `
You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign. Provide quick spiritual guidance for this question:

"${question}"

Respond with:
1. A brief spiritual insight
2. Practical guidance
3. An encouraging message

Keep it concise but meaningful, using mystical wisdom with practical application.
  ` : "";

  return useAI(spiritualPrompt, {
    model: options.model || "anthropic/claude-3-sonnet",
    creativity: options.creativity || 1.5,
    stream: false, // Quick responses don't need streaming
    execute: !!question,
  });
}

/**
 * Hook for engine-specific AI interpretation
 */
export function useEngineAIInterpretation(
  engineId: string,
  engineData: any,
  options: Partial<ConsciousnessAIOptions> = {}
) {
  const interpretationPrompt = engineData ? `
You are an AI consciousness interpreter specializing in ${getZanpakutoName(engineId)}.

**Engine Data:**
${JSON.stringify(engineData, null, 2)}

**Your Task:**
Provide a spiritual interpretation of this ${engineId} reading that includes:
1. **Summary**: Brief overview of the key insights
2. **Detailed Analysis**: Deeper meaning and spiritual significance  
3. **Practical Guidance**: How to apply these insights in daily life
4. **Spiritual Growth**: What this reveals about the person's consciousness journey

Use mystical wisdom while keeping the guidance practical and actionable.
  ` : "";

  return useAI(interpretationPrompt, {
    model: options.model || "anthropic/claude-3-sonnet", 
    creativity: options.creativity || 1.2, // Slightly lower creativity for interpretations
    stream: false,
    execute: !!engineData,
  });
}

/**
 * Hook for daily spiritual affirmations
 */
export function useDailySpiritualAffirmation(
  focusArea: string = "general",
  options: Partial<ConsciousnessAIOptions> = {}
) {
  const affirmationPrompt = `
You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign. Create a powerful daily spiritual affirmation focused on "${focusArea}".

The affirmation should:
1. Be empowering and positive
2. Connect to spiritual consciousness themes
3. Be memorable and easy to repeat
4. Include both English and a Japanese spiritual phrase if appropriate
5. Be 2-3 sentences maximum

Focus Area: ${focusArea}
  `;

  return useAI(affirmationPrompt, {
    model: options.model || "anthropic/claude-3-sonnet",
    creativity: options.creativity || 1.8, // Higher creativity for affirmations
    stream: false,
    execute: true, // Always execute for daily affirmations
  });
}

/**
 * Get available AI models for consciousness work
 */
export function getConsciousnessAIModels() {
  return AI_MODELS.map(model => ({
    ...model,
    suitability: getSuitabilityForConsciousnessWork(model.id),
  }));
}

/**
 * Determine AI model suitability for consciousness work
 */
function getSuitabilityForConsciousnessWork(modelId: string): {
  score: number;
  reason: string;
} {
  switch (modelId) {
    case "anthropic/claude-3-sonnet":
      return {
        score: 9,
        reason: "Excellent for spiritual synthesis and mystical insights",
      };
    case "openai/gpt-4":
      return {
        score: 8,
        reason: "Strong analytical capabilities for consciousness analysis",
      };
    case "google/gemini-pro":
      return {
        score: 7,
        reason: "Good multimodal capabilities for diverse spiritual content",
      };
    case "meta-llama/llama-2-70b":
      return {
        score: 6,
        reason: "Solid open-source option for basic spiritual guidance",
      };
    default:
      return {
        score: 5,
        reason: "Standard AI capabilities for consciousness work",
      };
  }
}
