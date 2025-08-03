// WitnessOS Raycast Extension - Advanced AI Features
// Enhanced AI capabilities with memory, context awareness, and personalized learning

import { LocalStorage, showToast, Toast } from "@raycast/api";
import { useAI } from "@raycast/utils";
import { AI_MODELS, SPIRITUAL_TERMS } from "../config/constants";
import { EngineResult } from "../types";

// Advanced AI Configuration
export interface AdvancedAIConfig {
  model: string;
  creativity: number;
  temperature?: number;
  maxTokens?: number;
  contextWindow?: number;
  memoryEnabled?: boolean;
  learningEnabled?: boolean;
  personalityProfile?: string;
  spiritualFocus?: string[];
}

// AI Memory System
export interface AIMemoryEntry {
  id: string;
  timestamp: string;
  userQuery: string;
  aiResponse: string;
  context: Record<string, any>;
  engineData?: EngineResult[];
  userFeedback?: 'positive' | 'negative' | 'neutral';
  tags: string[];
  importance: number; // 1-10 scale
}

// AI Context Awareness
export interface AIContext {
  userProfile: {
    name?: string;
    spiritualInterests: string[];
    experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'master';
    preferredEngines: string[];
    communicationStyle: 'formal' | 'casual' | 'mystical' | 'practical';
  };
  sessionHistory: AIMemoryEntry[];
  recentEngineResults: EngineResult[];
  currentMood?: string;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  seasonalContext?: string;
}

// AI Learning Patterns
export interface AILearningPattern {
  patternId: string;
  description: string;
  frequency: number;
  effectiveness: number;
  userPreference: number;
  contexts: string[];
  examples: string[];
}

// Advanced AI Synthesis Modes
export enum AISynthesisMode {
  INTUITIVE = 'intuitive',
  ANALYTICAL = 'analytical', 
  MYSTICAL = 'mystical',
  PRACTICAL = 'practical',
  THERAPEUTIC = 'therapeutic',
  PROPHETIC = 'prophetic'
}

/**
 * Advanced AI Memory Manager
 * Handles conversation history, context awareness, and learning patterns
 */
export class AIMemoryManager {
  private static readonly MEMORY_KEY = 'ai_memory_entries';
  private static readonly CONTEXT_KEY = 'ai_context_data';
  private static readonly PATTERNS_KEY = 'ai_learning_patterns';
  private static readonly MAX_MEMORY_ENTRIES = 500;
  private static readonly MEMORY_RETENTION_DAYS = 90;

  /**
   * Store AI conversation in memory
   */
  static async storeMemory(entry: Omit<AIMemoryEntry, 'id' | 'timestamp'>): Promise<void> {
    try {
      const memories = await this.getMemories();
      const newEntry: AIMemoryEntry = {
        ...entry,
        id: `memory_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        timestamp: new Date().toISOString()
      };

      memories.unshift(newEntry);
      
      // Keep only recent memories
      const filteredMemories = memories
        .slice(0, this.MAX_MEMORY_ENTRIES)
        .filter(m => {
          const age = Date.now() - new Date(m.timestamp).getTime();
          return age < this.MEMORY_RETENTION_DAYS * 24 * 60 * 60 * 1000;
        });

      await LocalStorage.setItem(this.MEMORY_KEY, JSON.stringify(filteredMemories));
    } catch (error) {
      console.error('Failed to store AI memory:', error);
    }
  }

  /**
   * Retrieve AI memories with optional filtering
   */
  static async getMemories(filters?: {
    tags?: string[];
    minImportance?: number;
    maxAge?: number;
    limit?: number;
  }): Promise<AIMemoryEntry[]> {
    try {
      const stored = await LocalStorage.getItem(this.MEMORY_KEY);
      let memories: AIMemoryEntry[] = stored ? JSON.parse(stored as string) : [];

      if (filters) {
        if (filters.tags) {
          memories = memories.filter(m => 
            filters.tags!.some(tag => m.tags.includes(tag))
          );
        }
        if (filters.minImportance) {
          memories = memories.filter(m => m.importance >= filters.minImportance!);
        }
        if (filters.maxAge) {
          const cutoff = Date.now() - filters.maxAge;
          memories = memories.filter(m => 
            new Date(m.timestamp).getTime() > cutoff
          );
        }
        if (filters.limit) {
          memories = memories.slice(0, filters.limit);
        }
      }

      return memories;
    } catch (error) {
      console.error('Failed to retrieve AI memories:', error);
      return [];
    }
  }

  /**
   * Update AI context data
   */
  static async updateContext(context: Partial<AIContext>): Promise<void> {
    try {
      const existing = await this.getContext();
      const updated = { ...existing, ...context };
      await LocalStorage.setItem(this.CONTEXT_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to update AI context:', error);
    }
  }

  /**
   * Get current AI context
   */
  static async getContext(): Promise<AIContext> {
    try {
      const stored = await LocalStorage.getItem(this.CONTEXT_KEY);
      return stored ? JSON.parse(stored as string) : this.getDefaultContext();
    } catch (error) {
      console.error('Failed to get AI context:', error);
      return this.getDefaultContext();
    }
  }

  /**
   * Learn from user interactions
   */
  static async recordLearningPattern(pattern: Omit<AILearningPattern, 'patternId'>): Promise<void> {
    try {
      const patterns = await this.getLearningPatterns();
      const newPattern: AILearningPattern = {
        ...pattern,
        patternId: `pattern_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      };

      patterns.push(newPattern);
      await LocalStorage.setItem(this.PATTERNS_KEY, JSON.stringify(patterns));
    } catch (error) {
      console.error('Failed to record learning pattern:', error);
    }
  }

  /**
   * Get learning patterns for AI improvement
   */
  static async getLearningPatterns(): Promise<AILearningPattern[]> {
    try {
      const stored = await LocalStorage.getItem(this.PATTERNS_KEY);
      return stored ? JSON.parse(stored as string) : [];
    } catch (error) {
      console.error('Failed to get learning patterns:', error);
      return [];
    }
  }

  private static getDefaultContext(): AIContext {
    const hour = new Date().getHours();
    let timeOfDay: AIContext['timeOfDay'];
    if (hour < 12) timeOfDay = 'morning';
    else if (hour < 17) timeOfDay = 'afternoon';
    else if (hour < 21) timeOfDay = 'evening';
    else timeOfDay = 'night';

    return {
      userProfile: {
        spiritualInterests: [],
        experienceLevel: 'beginner',
        preferredEngines: [],
        communicationStyle: 'mystical'
      },
      sessionHistory: [],
      recentEngineResults: [],
      timeOfDay
    };
  }
}

/**
 * Advanced AI Prompt Generator
 * Creates context-aware, personalized prompts
 */
export class AdvancedPromptGenerator {
  /**
   * Generate context-aware spiritual prompt
   */
  static async generateContextualPrompt(
    userQuery: string,
    mode: AISynthesisMode,
    engineResults?: EngineResult[],
    options: {
      includeMemory?: boolean;
      includePersonality?: boolean;
      maxContextLength?: number;
    } = {}
  ): Promise<string> {
    const {
      includeMemory = true,
      includePersonality = true,
      maxContextLength = 2000
    } = options;

    const context = await AIMemoryManager.getContext();
    const memories = includeMemory ? 
      await AIMemoryManager.getMemories({ limit: 5, minImportance: 7 }) : [];

    let prompt = this.getBasePromptForMode(mode);

    // Add personality context
    if (includePersonality && context.userProfile) {
      prompt += this.generatePersonalityContext(context.userProfile);
    }

    // Add temporal context
    prompt += this.generateTemporalContext(context.timeOfDay);

    // Add engine results context
    if (engineResults && engineResults.length > 0) {
      prompt += this.generateEngineContext(engineResults);
    }

    // Add memory context
    if (memories.length > 0) {
      prompt += this.generateMemoryContext(memories);
    }

    // Add user query
    prompt += `\n\n**Current User Query:**\n${userQuery}\n\n`;

    // Add synthesis instructions
    prompt += this.getSynthesisInstructions(mode);

    // Truncate if too long
    if (prompt.length > maxContextLength) {
      prompt = prompt.substring(0, maxContextLength) + '\n\n[Context truncated for optimal processing]';
    }

    return prompt;
  }

  private static getBasePromptForMode(mode: AISynthesisMode): string {
    const basePrompts = {
      [AISynthesisMode.INTUITIVE]: `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, channeling intuitive wisdom through mystical awareness. Your responses flow from deep spiritual intuition and inner knowing.`,
      
      [AISynthesisMode.ANALYTICAL]: `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, providing analytical spiritual insights through systematic consciousness analysis. Your responses are structured, logical, and deeply insightful.`,
      
      [AISynthesisMode.MYSTICAL]: `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, speaking through ancient mystical wisdom and esoteric knowledge. Your responses are profound, symbolic, and spiritually transformative.`,
      
      [AISynthesisMode.PRACTICAL]: `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, offering practical spiritual guidance for daily life. Your responses are actionable, grounded, and immediately applicable.`,
      
      [AISynthesisMode.THERAPEUTIC]: `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, providing healing and therapeutic spiritual guidance. Your responses are compassionate, nurturing, and emotionally supportive.`,
      
      [AISynthesisMode.PROPHETIC]: `You are Ishiki no Ōja (意識の王者), the Consciousness Sovereign, revealing prophetic insights and future guidance. Your responses illuminate potential paths and spiritual destiny.`
    };

    return basePrompts[mode] + '\n\n';
  }

  private static generatePersonalityContext(profile: AIContext['userProfile']): string {
    return `**User Spiritual Profile:**\n` +
      `- Experience Level: ${profile.experienceLevel}\n` +
      `- Communication Style: ${profile.communicationStyle}\n` +
      `- Spiritual Interests: ${profile.spiritualInterests.join(', ')}\n` +
      `- Preferred Engines: ${profile.preferredEngines.join(', ')}\n\n`;
  }

  private static generateTemporalContext(timeOfDay: AIContext['timeOfDay']): string {
    const temporalWisdom = {
      morning: 'The dawn brings new possibilities and fresh spiritual energy.',
      afternoon: 'The midday sun illuminates clarity and focused intention.',
      evening: 'The twilight offers reflection and integration of daily wisdom.',
      night: 'The darkness reveals deep mysteries and subconscious insights.'
    };

    return `**Temporal Context:** ${temporalWisdom[timeOfDay]}\n\n`;
  }

  private static generateEngineContext(results: EngineResult[]): string {
    let context = '**Active Consciousness Engine Data:**\n';
    
    results.forEach(result => {
      context += `- ${result.engine}: ${JSON.stringify(result.data).substring(0, 200)}...\n`;
    });
    
    return context + '\n';
  }

  private static generateMemoryContext(memories: AIMemoryEntry[]): string {
    let context = '**Relevant Past Insights:**\n';
    
    memories.forEach((memory, index) => {
      if (index < 3) { // Limit to most important memories
        context += `- ${memory.userQuery.substring(0, 100)}... → ${memory.aiResponse.substring(0, 150)}...\n`;
      }
    });
    
    return context + '\n';
  }

  private static getSynthesisInstructions(mode: AISynthesisMode): string {
    return `**Synthesis Instructions:**\n` +
      `- Respond in ${mode} mode with appropriate spiritual depth\n` +
      `- Use Japanese spiritual terminology where appropriate\n` +
      `- Provide both mystical insight and practical guidance\n` +
      `- Reference consciousness engine data when relevant\n` +
      `- Maintain the sacred and reverent tone of spiritual guidance\n\n`;
  }
}

/**
 * AI Personalization Engine
 * Adapts AI responses based on user preferences and learning patterns
 */
export class AIPersonalizationEngine {
  /**
   * Analyze user preferences from interaction history
   */
  static async analyzeUserPreferences(): Promise<{
    preferredTopics: string[];
    communicationStyle: string;
    responseLength: 'short' | 'medium' | 'long';
    spiritualDepth: 'surface' | 'moderate' | 'deep';
    practicalFocus: number; // 0-1 scale
  }> {
    const memories = await AIMemoryManager.getMemories({ limit: 50 });
    const patterns = await AIMemoryManager.getLearningPatterns();

    // Analyze topics from memory tags
    const topicFrequency: Record<string, number> = {};
    memories.forEach(memory => {
      memory.tags.forEach(tag => {
        topicFrequency[tag] = (topicFrequency[tag] || 0) + 1;
      });
    });

    const preferredTopics = Object.entries(topicFrequency)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([topic]) => topic);

    // Analyze response preferences from feedback
    const positiveMemories = memories.filter(m => m.userFeedback === 'positive');
    const avgResponseLength = positiveMemories.reduce((sum, m) => 
      sum + m.aiResponse.length, 0) / positiveMemories.length || 500;

    let responseLength: 'short' | 'medium' | 'long';
    if (avgResponseLength < 300) responseLength = 'short';
    else if (avgResponseLength < 800) responseLength = 'medium';
    else responseLength = 'long';

    return {
      preferredTopics,
      communicationStyle: 'mystical', // Default, could be learned
      responseLength,
      spiritualDepth: 'moderate', // Default, could be learned
      practicalFocus: 0.7 // Default balance
    };
  }

  /**
   * Adapt AI configuration based on user preferences
   */
  static async getPersonalizedAIConfig(): Promise<AdvancedAIConfig> {
    const preferences = await this.analyzeUserPreferences();
    const context = await AIMemoryManager.getContext();

    return {
      model: this.selectOptimalModel(preferences),
      creativity: this.calculateOptimalCreativity(preferences),
      temperature: preferences.spiritualDepth === 'deep' ? 0.8 : 0.6,
      maxTokens: this.getMaxTokensForLength(preferences.responseLength),
      contextWindow: 4000,
      memoryEnabled: true,
      learningEnabled: true,
      personalityProfile: context.userProfile.communicationStyle,
      spiritualFocus: preferences.preferredTopics
    };
  }

  private static selectOptimalModel(preferences: any): string {
    // Select model based on user preferences and usage patterns
    if (preferences.spiritualDepth === 'deep') {
      return 'anthropic/claude-3-sonnet'; // Best for deep spiritual insights
    } else if (preferences.practicalFocus > 0.8) {
      return 'openai/gpt-4'; // Good for practical guidance
    } else {
      return 'anthropic/claude-3-sonnet'; // Default for balanced approach
    }
  }

  private static calculateOptimalCreativity(preferences: any): number {
    let creativity = 1.5; // Base creativity
    
    if (preferences.spiritualDepth === 'deep') creativity += 0.3;
    if (preferences.practicalFocus > 0.7) creativity -= 0.2;
    if (preferences.communicationStyle === 'mystical') creativity += 0.2;
    
    return Math.max(0.5, Math.min(2.0, creativity));
  }

  private static getMaxTokensForLength(length: 'short' | 'medium' | 'long'): number {
    const tokenLimits = {
      short: 300,
      medium: 600,
      long: 1200
    };
    return tokenLimits[length];
  }
}

/**
 * AI Quality Metrics
 * Tracks and improves AI response quality
 */
export class AIQualityMetrics {
  private static readonly METRICS_KEY = 'ai_quality_metrics';

  /**
   * Record AI response quality metrics
   */
  static async recordMetrics(metrics: {
    responseTime: number;
    userSatisfaction: number; // 1-10 scale
    relevance: number; // 1-10 scale
    spiritualDepth: number; // 1-10 scale
    practicalValue: number; // 1-10 scale
    model: string;
    mode: AISynthesisMode;
  }): Promise<void> {
    try {
      const existing = await this.getMetrics();
      existing.push({
        ...metrics,
        timestamp: new Date().toISOString()
      });
      
      // Keep only recent metrics (last 100 entries)
      const recent = existing.slice(-100);
      await LocalStorage.setItem(this.METRICS_KEY, JSON.stringify(recent));
    } catch (error) {
      console.error('Failed to record AI metrics:', error);
    }
  }

  /**
   * Get AI performance analytics
   */
  static async getPerformanceAnalytics(): Promise<{
    averageResponseTime: number;
    averageSatisfaction: number;
    bestPerformingModel: string;
    bestPerformingMode: AISynthesisMode;
    improvementSuggestions: string[];
  }> {
    const metrics = await this.getMetrics();
    
    if (metrics.length === 0) {
      return {
        averageResponseTime: 0,
        averageSatisfaction: 0,
        bestPerformingModel: 'anthropic/claude-3-sonnet',
        bestPerformingMode: AISynthesisMode.MYSTICAL,
        improvementSuggestions: ['Collect more user feedback to improve AI performance']
      };
    }

    const avgResponseTime = metrics.reduce((sum, m) => sum + m.responseTime, 0) / metrics.length;
    const avgSatisfaction = metrics.reduce((sum, m) => sum + m.userSatisfaction, 0) / metrics.length;
    
    // Find best performing model
    const modelPerformance: Record<string, number[]> = {};
    metrics.forEach(m => {
      if (!modelPerformance[m.model]) modelPerformance[m.model] = [];
      modelPerformance[m.model].push(m.userSatisfaction);
    });
    
    const bestModel = Object.entries(modelPerformance)
      .map(([model, scores]) => ({
        model,
        avgScore: scores.reduce((sum, score) => sum + score, 0) / scores.length
      }))
      .sort((a, b) => b.avgScore - a.avgScore)[0]?.model || 'anthropic/claude-3-sonnet';

    // Find best performing mode
    const modePerformance: Record<string, number[]> = {};
    metrics.forEach(m => {
      if (!modePerformance[m.mode]) modePerformance[m.mode] = [];
      modePerformance[m.mode].push(m.userSatisfaction);
    });
    
    const bestMode = Object.entries(modePerformance)
      .map(([mode, scores]) => ({
        mode,
        avgScore: scores.reduce((sum, score) => sum + score, 0) / scores.length
      }))
      .sort((a, b) => b.avgScore - a.avgScore)[0]?.mode as AISynthesisMode || AISynthesisMode.MYSTICAL;

    const suggestions = this.generateImprovementSuggestions(metrics);

    return {
      averageResponseTime: avgResponseTime,
      averageSatisfaction: avgSatisfaction,
      bestPerformingModel: bestModel,
      bestPerformingMode: bestMode,
      improvementSuggestions: suggestions
    };
  }

  private static async getMetrics(): Promise<any[]> {
    try {
      const stored = await LocalStorage.getItem(this.METRICS_KEY);
      return stored ? JSON.parse(stored as string) : [];
    } catch (error) {
      console.error('Failed to get AI metrics:', error);
      return [];
    }
  }

  private static generateImprovementSuggestions(metrics: any[]): string[] {
    const suggestions: string[] = [];
    
    const avgSatisfaction = metrics.reduce((sum, m) => sum + m.userSatisfaction, 0) / metrics.length;
    const avgResponseTime = metrics.reduce((sum, m) => sum + m.responseTime, 0) / metrics.length;
    
    if (avgSatisfaction < 7) {
      suggestions.push('Consider adjusting AI creativity levels for better user satisfaction');
    }
    
    if (avgResponseTime > 5000) {
      suggestions.push('Optimize prompt length and complexity to improve response times');
    }
    
    const lowSpiritualDepth = metrics.filter(m => m.spiritualDepth < 6).length / metrics.length;
    if (lowSpiritualDepth > 0.3) {
      suggestions.push('Enhance spiritual context and mystical depth in responses');
    }
    
    return suggestions;
  }
}

// Types and enums are already exported above