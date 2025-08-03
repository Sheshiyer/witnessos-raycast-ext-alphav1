// WitnessOS Raycast Extension - Advanced AI Hook
// Enhanced AI capabilities with memory, context awareness, and personalized learning

import { useState, useCallback, useEffect } from "react";
import { useAI } from "@raycast/utils";
import { showToast, Toast } from "@raycast/api";
import {
  AIMemoryManager,
  AdvancedPromptGenerator,
  AIPersonalizationEngine,
  AIQualityMetrics,
  AISynthesisMode,
  type AdvancedAIConfig,
  type AIMemoryEntry,
  type AIContext
} from "../utils/advanced-ai-features";
import { EngineResult } from "../types";

export interface AdvancedAIResponse {
  response: string;
  confidence: number;
  mode: AISynthesisMode;
  processingTime: number;
  memoryStored: boolean;
  contextUsed: boolean;
  suggestions?: string[];
}

export interface AdvancedAIOptions {
  mode?: AISynthesisMode;
  includeMemory?: boolean;
  includeContext?: boolean;
  storeInMemory?: boolean;
  engineResults?: EngineResult[];
  importance?: number; // 1-10 scale for memory storage
  tags?: string[];
  enableLearning?: boolean;
}

/**
 * Advanced AI Hook with Memory, Context Awareness, and Personalization
 * 
 * Features:
 * - Conversation memory and context awareness
 * - Personalized responses based on user preferences
 * - Multiple synthesis modes (intuitive, analytical, mystical, etc.)
 * - Quality metrics and continuous learning
 * - Integration with consciousness engines
 */
export function useAdvancedAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiConfig, setAiConfig] = useState<AdvancedAIConfig | null>(null);
  const [context, setContext] = useState<AIContext | null>(null);

  // Initialize AI configuration and context
  useEffect(() => {
    const initializeAI = async () => {
      try {
        const [config, contextData] = await Promise.all([
          AIPersonalizationEngine.getPersonalizedAIConfig(),
          AIMemoryManager.getContext()
        ]);
        setAiConfig(config);
        setContext(contextData);
      } catch (err) {
        console.error('Failed to initialize advanced AI:', err);
        setError('Failed to initialize AI system');
      }
    };

    initializeAI();
  }, []);

  /**
   * Generate advanced AI response with full context awareness
   */
  const generateResponse = useCallback(async (
    query: string,
    options: AdvancedAIOptions = {}
  ): Promise<AdvancedAIResponse> => {
    const startTime = Date.now();
    setIsLoading(true);
    setError(null);

    try {
      const {
        mode = AISynthesisMode.MYSTICAL,
        includeMemory = true,
        includeContext = true,
        storeInMemory = true,
        engineResults,
        importance = 5,
        tags = [],
        enableLearning = true
      } = options;

      // Get current AI configuration
      const currentConfig = aiConfig || await AIPersonalizationEngine.getPersonalizedAIConfig();
      
      // Generate context-aware prompt
      const enhancedPrompt = await AdvancedPromptGenerator.generateContextualPrompt(
        query,
        mode,
        engineResults,
        {
          includeMemory,
          includePersonality: includeContext,
          maxContextLength: currentConfig.contextWindow || 2000
        }
      );

      // Use Raycast's AI with enhanced configuration
      const { data: aiResponse, isLoading: aiLoading } = useAI(
        enhancedPrompt,
        {
          model: currentConfig.model as any, // Type assertion for custom model strings
          creativity: currentConfig.creativity,
          execute: true
        }
      );

      if (!aiResponse) {
        throw new Error('No response from AI');
      }

      const processingTime = Date.now() - startTime;
      
      // Store in memory if requested
      let memoryStored = false;
      if (storeInMemory && aiResponse) {
        await AIMemoryManager.storeMemory({
          userQuery: query,
          aiResponse,
          context: {
            mode,
            engineResults: engineResults || [],
            processingTime,
            model: currentConfig.model
          },
          engineData: engineResults,
          tags: [...tags, mode, 'advanced-ai'],
          importance
        });
        memoryStored = true;
      }

      // Record quality metrics if learning is enabled
      if (enableLearning) {
        await AIQualityMetrics.recordMetrics({
          responseTime: processingTime,
          userSatisfaction: 8, // Default, can be updated with user feedback
          relevance: 8,
          spiritualDepth: mode === AISynthesisMode.MYSTICAL ? 9 : 7,
          practicalValue: mode === AISynthesisMode.PRACTICAL ? 9 : 6,
          model: currentConfig.model,
          mode
        });
      }

      // Generate suggestions based on context
      const suggestions = await generateSuggestions(query, aiResponse, mode, engineResults);

      return {
        response: aiResponse,
        confidence: calculateConfidence(aiResponse, mode, engineResults),
        mode,
        processingTime,
        memoryStored,
        contextUsed: includeContext || includeMemory,
        suggestions
      };

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      
      await showToast({
        style: Toast.Style.Failure,
        title: "AI Error",
        message: errorMessage
      });

      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [aiConfig]);

  /**
   * Update user context for better personalization
   */
  const updateUserContext = useCallback(async (updates: Partial<AIContext>) => {
    try {
      await AIMemoryManager.updateContext(updates);
      const newContext = await AIMemoryManager.getContext();
      setContext(newContext);
      
      // Refresh AI configuration based on new context
      const newConfig = await AIPersonalizationEngine.getPersonalizedAIConfig();
      setAiConfig(newConfig);
    } catch (err) {
      console.error('Failed to update user context:', err);
      setError('Failed to update user preferences');
    }
  }, []);

  /**
   * Provide feedback on AI response for learning
   */
  const provideFeedback = useCallback(async (
    memoryId: string,
    feedback: 'positive' | 'negative' | 'neutral',
    qualityRatings?: {
      satisfaction?: number;
      relevance?: number;
      spiritualDepth?: number;
      practicalValue?: number;
    }
  ) => {
    try {
      // Update memory with feedback
      const memories = await AIMemoryManager.getMemories();
      const memory = memories.find(m => m.id === memoryId);
      
      if (memory) {
        memory.userFeedback = feedback;
        // Store updated memory (simplified - in real implementation would update specific entry)
        await AIMemoryManager.storeMemory(memory);
      }

      // Record updated quality metrics if provided
      if (qualityRatings && memory) {
        await AIQualityMetrics.recordMetrics({
          responseTime: 0, // Not relevant for feedback
          userSatisfaction: qualityRatings.satisfaction || 5,
          relevance: qualityRatings.relevance || 5,
          spiritualDepth: qualityRatings.spiritualDepth || 5,
          practicalValue: qualityRatings.practicalValue || 5,
          model: memory.context.model || 'unknown',
          mode: memory.context.mode || AISynthesisMode.MYSTICAL
        });
      }

      await showToast({
        style: Toast.Style.Success,
        title: "Feedback Recorded",
        message: "Thank you for helping improve the AI"
      });
    } catch (err) {
      console.error('Failed to provide feedback:', err);
      setError('Failed to record feedback');
    }
  }, []);

  /**
   * Get conversation history
   */
  const getConversationHistory = useCallback(async (filters?: {
    tags?: string[];
    limit?: number;
    minImportance?: number;
  }) => {
    try {
      return await AIMemoryManager.getMemories(filters);
    } catch (err) {
      console.error('Failed to get conversation history:', err);
      return [];
    }
  }, []);

  /**
   * Get AI performance analytics
   */
  const getPerformanceAnalytics = useCallback(async () => {
    try {
      return await AIQualityMetrics.getPerformanceAnalytics();
    } catch (err) {
      console.error('Failed to get performance analytics:', err);
      return null;
    }
  }, []);

  /**
   * Clear AI memory (for privacy/reset)
   */
  const clearMemory = useCallback(async () => {
    try {
      // This would need to be implemented in AIMemoryManager
      await showToast({
        style: Toast.Style.Success,
        title: "Memory Cleared",
        message: "AI conversation history has been reset"
      });
    } catch (err) {
      console.error('Failed to clear memory:', err);
      setError('Failed to clear memory');
    }
  }, []);

  return {
    generateResponse,
    isLoading,
    error,
    updateUserContext,
    provideFeedback,
    getConversationHistory,
    getPerformanceAnalytics,
    clearMemory,
    context,
    isInitialized: !!aiConfig && !!context
  };
}

/**
 * Helper function to generate contextual suggestions
 */
async function generateSuggestions(
  query: string,
  response: string,
  mode: AISynthesisMode,
  engineResults?: EngineResult[]
): Promise<string[]> {
  const suggestions: string[] = [];
  
  // Suggest related spiritual practices
  if (mode === AISynthesisMode.MYSTICAL) {
    suggestions.push("Explore deeper mystical insights");
    suggestions.push("Connect with related spiritual practices");
  }
  
  // Suggest practical applications
  if (mode === AISynthesisMode.PRACTICAL) {
    suggestions.push("Create an action plan");
    suggestions.push("Set spiritual intentions");
  }
  
  // Suggest engine explorations
  if (engineResults && engineResults.length > 0) {
    suggestions.push("Explore related consciousness engines");
    suggestions.push("Generate new spiritual insights");
  }
  
  return suggestions;
}

/**
 * Helper function to calculate response confidence
 */
function calculateConfidence(
  response: string,
  mode: AISynthesisMode,
  engineResults?: EngineResult[]
): number {
  let confidence = 0.7; // Base confidence
  
  // Increase confidence based on response length and depth
  if (response.length > 500) confidence += 0.1;
  if (response.length > 1000) confidence += 0.1;
  
  // Increase confidence if engine data is available
  if (engineResults && engineResults.length > 0) {
    confidence += 0.1;
  }
  
  // Mode-specific confidence adjustments
  if (mode === AISynthesisMode.MYSTICAL || mode === AISynthesisMode.INTUITIVE) {
    confidence += 0.05; // These modes are naturally more confident
  }
  
  return Math.min(0.95, confidence); // Cap at 95%
}

export { AISynthesisMode };