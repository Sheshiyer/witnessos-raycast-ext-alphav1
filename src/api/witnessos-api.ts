// WitnessOS Raycast Extension - Main API Client
// Consciousness engines and AI-powered spiritual guidance API

import { getPreferenceValues, LocalStorage } from "@raycast/api";
import { APIClient } from "./client";
import { APICache } from "./cache";
import {
  APIResponse,
  UserProfile,
  NumerologyInput,
  NumerologyResult,
  TarotInput,
  TarotResult,
  BiorhythmInput,
  BiorhythmResult,
  IChingInput,
  IChingResult,
  HumanDesignInput,
  HumanDesignResult,
  WorkflowResult,
  BatchCalculation,
  BatchResult,
  AIOptions,
  AIResult,
  ExtensionPreferences,
} from "../types";

/**
 * Main WitnessOS API client with consciousness engines and AI integration
 */
export class WitnessOSAPI extends APIClient {
  private cache: APICache;
  private userProfile: UserProfile | null = null;

  constructor() {
    super();
    this.cache = new APICache();
  }

  /**
   * Get user profile from LocalStorage
   */
  private async getUserProfile(): Promise<UserProfile> {
    if (this.userProfile) {
      return this.userProfile;
    }

    try {
      const storedProfile = await LocalStorage.getItem("witnessos_user_profile");

      if (storedProfile && typeof storedProfile === "string") {
        this.userProfile = JSON.parse(storedProfile);
        return this.userProfile!;
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }

    // Fallback to preferences if no stored profile
    const preferences = getPreferenceValues<ExtensionPreferences>();
    this.userProfile = {
      fullName: preferences.fullName || "User",
      birthDate: preferences.birthDate || "1990-01-01",
      birthTime: preferences.birthTime || "12:00",
      birthLocation: preferences.birthLocation || "Unknown",
    };

    return this.userProfile;
  }

  // ===== CONSCIOUSNESS ENGINES =====

  /**
   * Kazuhana (数花) - Numerology Engine
   */
  async calculateNumerology(
    input?: Partial<NumerologyInput>,
    useCache: boolean = true
  ): Promise<APIResponse<NumerologyResult>> {
    const userProfile = await this.getUserProfile();

    const numerologyInput: NumerologyInput = {
      birth_date: input?.birth_date || this.userProfile?.birthDate || '1990-01-01',
      full_name: input?.full_name || this.userProfile?.fullName || 'User',
    };

    const cacheKey = APICache.generateKey("numerology", numerologyInput);

    if (useCache) {
      const cached = await this.cache.get<APIResponse<NumerologyResult>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const result = await this.post<APIResponse<NumerologyResult>>("/engines/numerology/calculate", {
      input: numerologyInput,
      options: { useCache },
    });

    if (useCache && result.success) {
      const ttl = APICache.getEngineTTL("numerology");
      await this.cache.set(cacheKey, result, ttl);
    }

    return result;
  }

  /**
   * Mirai no Kagami (未来の鏡) - Tarot Engine
   */
  async getTarotReading(
    input: TarotInput,
    useCache: boolean = false // Tarot readings should be fresh
  ): Promise<APIResponse<TarotResult>> {
    const cacheKey = APICache.generateKey("tarot", input);

    if (useCache) {
      const cached = await this.cache.get<APIResponse<TarotResult>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const result = await this.post<APIResponse<TarotResult>>("/engines/tarot/calculate", {
      input,
      options: { useCache },
    });

    if (useCache && result.success) {
      const ttl = APICache.getEngineTTL("tarot");
      await this.cache.set(cacheKey, result, ttl);
    }

    return result;
  }

  /**
   * Seimei no Nami (生命の波) - Biorhythm Engine
   */
  async calculateBiorhythm(
    input?: Partial<BiorhythmInput>,
    useCache: boolean = true
  ): Promise<APIResponse<BiorhythmResult>> {
    const biorhythmInput: BiorhythmInput = {
      birth_date: input?.birth_date || this.userProfile?.birthDate || '1990-01-01',
      target_date: input?.target_date || new Date().toISOString().split('T')[0],
      days_ahead: input?.days_ahead || 7,
    };

    const cacheKey = APICache.generateKey("biorhythm", biorhythmInput);

    if (useCache) {
      const cached = await this.cache.get<APIResponse<BiorhythmResult>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const result = await this.post<APIResponse<BiorhythmResult>>("/engines/biorhythm/calculate", {
      input: biorhythmInput,
      options: { useCache },
    });

    if (useCache && result.success) {
      const ttl = APICache.getEngineTTL("biorhythm");
      await this.cache.set(cacheKey, result, ttl);
    }

    return result;
  }

  /**
   * Kodai no Koe (古代の声) - I-Ching Engine
   */
  async getIChingReading(
    input: IChingInput,
    useCache: boolean = true
  ): Promise<APIResponse<IChingResult>> {
    const cacheKey = APICache.generateKey("iching", input);

    if (useCache) {
      const cached = await this.cache.get<APIResponse<IChingResult>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const result = await this.post<APIResponse<IChingResult>>("/engines/iching/calculate", {
      input,
      options: { useCache },
    });

    if (useCache && result.success) {
      const ttl = APICache.getEngineTTL("iching");
      await this.cache.set(cacheKey, result, ttl);
    }

    return result;
  }

  /**
   * Tamashii no Sekkei (魂の設計) - Human Design Engine
   */
  async calculateHumanDesign(
    input?: Partial<HumanDesignInput>,
    useCache: boolean = true
  ): Promise<APIResponse<HumanDesignResult>> {
    const humanDesignInput: HumanDesignInput = {
      birth_date: input?.birth_date || this.userProfile?.birthDate || '1990-01-01',
      birth_time: input?.birth_time || this.userProfile?.birthTime || "12:00",
      birth_location: input?.birth_location || this.userProfile?.birthLocation || "New York, NY, USA",
    };

    const cacheKey = APICache.generateKey("human_design", humanDesignInput);

    if (useCache) {
      const cached = await this.cache.get<APIResponse<HumanDesignResult>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const result = await this.post<APIResponse<HumanDesignResult>>("/engines/human_design/calculate", {
      input: humanDesignInput,
      options: { useCache },
    });

    if (useCache && result.success) {
      const ttl = APICache.getEngineTTL("human_design");
      await this.cache.set(cacheKey, result, ttl);
    }

    return result;
  }

  // ===== WORKFLOW METHODS =====

  /**
   * Get daily spiritual guidance (Biorhythm + I-Ching + Tarot synthesis)
   */
  async getDailyGuidance(
    intention?: string,
    useCache: boolean = true
  ): Promise<APIResponse<WorkflowResult>> {
    const workflowInput = {
      userProfile: this.userProfile,
      intention: intention || "guidance for today and optimal energy management",
      workflow_type: "daily",
    };

    const cacheKey = APICache.generateKey("daily_guidance", workflowInput);

    if (useCache) {
      const cached = await this.cache.get<APIResponse<WorkflowResult>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const result = await this.post<APIResponse<WorkflowResult>>("/workflows/daily", workflowInput);

    if (useCache && result.success) {
      // Cache for 1 hour (daily guidance changes throughout the day)
      await this.cache.set(cacheKey, result, 60);
    }

    return result;
  }

  /**
   * Get weekly consciousness forecast
   */
  async getWeeklyForecast(
    intention?: string,
    useCache: boolean = true
  ): Promise<APIResponse<WorkflowResult>> {
    const workflowInput = {
      userProfile: this.userProfile,
      intention: intention || "weekly spiritual guidance and energy patterns",
      workflow_type: "weekly",
    };

    const cacheKey = APICache.generateKey("weekly_forecast", workflowInput);

    if (useCache) {
      const cached = await this.cache.get<APIResponse<WorkflowResult>>(cacheKey);
      if (cached) {
        return { ...cached, cached: true };
      }
    }

    const result = await this.post<APIResponse<WorkflowResult>>("/workflows/weekly", workflowInput);

    if (useCache && result.success) {
      // Cache for 6 hours
      await this.cache.set(cacheKey, result, 6 * 60);
    }

    return result;
  }

  // ===== BATCH PROCESSING =====

  /**
   * Batch calculate multiple consciousness engines
   */
  async batchCalculate(
    calculations: BatchCalculation[],
    useCache: boolean = true
  ): Promise<APIResponse<BatchResult>> {
    // Check cache for each calculation
    const cachedResults: any[] = [];
    const uncachedCalculations: BatchCalculation[] = [];

    for (const calc of calculations) {
      const cacheKey = APICache.generateKey(calc.engine, calc.input);
      const cached = await this.cache.get(cacheKey);
      
      if (cached && useCache) {
        cachedResults.push({
          engine: calc.engine,
          data: cached,
          cached: true,
        });
      } else {
        uncachedCalculations.push(calc);
      }
    }

    // Fetch uncached calculations using individual engine endpoints
    let freshResults: any[] = [];
    if (uncachedCalculations.length > 0) {
      const promises = uncachedCalculations.map(async (calc) => {
        try {
          const response = await this.post<APIResponse<any>>(`/engines/${calc.engine}/calculate`, {
            input: calc.input
          });
          
          if (response.success && response.data) {
            // Cache the result
            if (useCache) {
              const cacheKey = APICache.generateKey(calc.engine, calc.input);
              const ttl = APICache.getEngineTTL(calc.engine);
              await this.cache.set(cacheKey, response.data, ttl);
            }
            
            return {
              engine: calc.engine,
              data: response.data,
              cached: false,
            };
          }
          return null;
        } catch (error) {
          console.error(`Failed to calculate ${calc.engine}:`, error);
          return null;
        }
      });

      const results = await Promise.all(promises);
      freshResults = results.filter(result => result !== null);
    }

    return {
      success: true,
      data: {
        results: [...cachedResults, ...freshResults],
        cached: cachedResults.length > 0,
        timestamp: new Date().toISOString(),
        processing_time: 0,
        engines_processed: calculations.length,
      },
      timestamp: new Date().toISOString(),
    };
  }

  // ===== AI INTEGRATION =====

  /**
   * Ishiki no Ōja (意識の王者) - AI Consciousness Synthesis
   */
  async synthesizeWithAI(
    engineResults: any[],
    options: AIOptions & { intention?: string; focusArea?: string }
  ): Promise<APIResponse<AIResult>> {
    const synthesisInput = {
      results: engineResults,
      aiConfig: {
        model: options.model || "anthropic/claude-3-sonnet",
        creativity: options.creativity || 1.5,
        intention: options.intention || "spiritual guidance and consciousness insights",
        focusArea: options.focusArea || "general",
      },
    };

    return this.post<APIResponse<AIResult>>("/ai/synthesize", synthesisInput);
  }

  // ===== UTILITY METHODS =====

  /**
   * Load all consciousness engines in batch
   */
  async loadConsciousnessEngines(useCache: boolean = true): Promise<APIResponse<BatchResult>> {
    const userProfile = await this.getUserProfile();
    const engines = [
      { engine: 'numerology', input: { birth_date: userProfile.birthDate || '1990-01-01', full_name: userProfile.fullName || 'User' } },
      { engine: 'tarot', input: { question: 'General guidance', spread_type: 'single' } },
      { engine: 'biorhythm', input: { birth_date: userProfile.birthDate || '1990-01-01', target_date: new Date().toISOString().split('T')[0] } },
      { engine: 'iching', input: { question: 'General insight' } },
      { engine: 'human_design', input: { birth_date: userProfile.birthDate || '1990-01-01', birth_time: userProfile.birthTime || '12:00', birth_location: userProfile.birthLocation || 'New York, NY, USA' } },
      { engine: 'enneagram', input: { birth_date: userProfile.birthDate || '1990-01-01', personality_type: 'unknown' } },
      { engine: 'vedic_astrology', input: { birth_date: userProfile.birthDate || '1990-01-01', birth_time: userProfile.birthTime || '12:00', birth_location: userProfile.birthLocation || 'New York, NY, USA' } },
      { engine: 'gene_keys', input: { birth_date: userProfile.birthDate || '1990-01-01', birth_time: userProfile.birthTime || '12:00', birth_location: userProfile.birthLocation || 'New York, NY, USA' } },
      { engine: 'chakra_analysis', input: { birth_date: userProfile.birthDate || '1990-01-01', meditation_level: 'beginner' } },
      { engine: 'ai_synthesis', input: { engines_to_synthesize: ['numerology', 'tarot', 'biorhythm', 'iching', 'human_design'], intention: 'General consciousness analysis' } }
    ];
    return this.batchCalculate(engines, useCache);
  }

  /**
   * List available consciousness engines
   */
  async listEngines(): Promise<APIResponse<{ engines: any[] }>> {
    return this.get("/engines");
  }

  /**
   * Get engine status and availability
   */
  async getEngineStatus(engineId: string): Promise<APIResponse<{ available: boolean; metadata: any }>> {
    return this.get(`/engines/${engineId}/status`);
  }

  /**
   * Clear cache for specific pattern
   */
  async clearCache(pattern?: string): Promise<void> {
    await this.cache.invalidate(pattern);
  }

  /**
   * Get cache statistics
   */
  getCacheStats() {
    return this.cache.getStats();
  }

  /**
   * Update user profile
   */
  updateUserProfile(profile: Partial<UserProfile>): void {
    this.userProfile = { ...this.userProfile || {}, ...profile };
  }

  /**
   * Get current user profile
   */
  getUserProfileData(): UserProfile {
    return { ...this.userProfile || {} };
  }
}
