/**
 * Simplified API Client for WitnessOS Alpha Dashboard
 * Hardcoded for Shesh's use with minimal authentication
 */

import { getPreferenceValues, showToast, Toast, LocalStorage } from "@raycast/api";

interface AlphaPreferences {
  apiBaseUrl?: string;
  defaultAIModel?: string;
  enableBackgroundRefresh?: boolean;
  cacheTimeout?: string;
  preferredEngines?: string;
  fullName?: string;
  birthDate?: string;
  birthTime?: string;
  birthLocation?: string;
}

interface UserProfile {
  email: string;
  fullName: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  timezone: string;
}

interface EngineRequest {
  engine: string;
  input: UserProfile & {
    targetDate?: string;
    question?: string;
  };
  options?: {
    useCache?: boolean;
    aiModel?: string;
    creativity?: number;
  };
}

interface EngineResponse {
  engine: string;
  data: any;
  interpretation?: {
    summary: string;
    detailed: string;
    insights: string[];
    recommendations: string[];
  };
  timestamp: string;
  cached?: boolean;
}

export class AlphaAPIClient {
  private baseUrl: string;
  private userProfile: UserProfile | null = null;

  constructor() {
    const preferences = getPreferenceValues<AlphaPreferences>();
    this.baseUrl = preferences.apiBaseUrl || "https://api.witnessos.space";
  }

  /**
   * Load user profile from LocalStorage
   */
  private async loadUserProfile(): Promise<UserProfile> {
    if (this.userProfile) {
      return this.userProfile;
    }

    try {
      const storedProfile = await LocalStorage.getItem("witnessos_user_profile");

      if (storedProfile && typeof storedProfile === "string") {
        const profile = JSON.parse(storedProfile);
        this.userProfile = {
          email: profile.email || "user@example.com",
          fullName: profile.fullName,
          birthDate: profile.birthDate,
          birthTime: profile.birthTime,
          birthLocation: profile.birthLocation,
          timezone: profile.timezone || "UTC"
        };
        return this.userProfile;
      }
    } catch (error) {
      console.error("Failed to load user profile:", error);
    }

    // No fallback profile - require user to set up profile
     throw new Error("User profile not found. Please set up your profile first.");
  }

  /**
   * Get user profile (loads from storage)
   */
  async getUserProfile(): Promise<UserProfile> {
    return await this.loadUserProfile();
  }

  /**
   * Simple API request with minimal authentication
   */
  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    try {
      const userProfile = await this.getUserProfile();

      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          "X-User-Email": userProfile.email, // Simple auth for alpha
          "X-Alpha-Version": "true",
          ...options.headers,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API Error ${response.status}: ${errorText}`);
      }

      return await response.json();
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "API Request Failed",
        message: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    }
  }

  /**
   * Calculate numerology for the user
   */
  async calculateNumerology(): Promise<EngineResponse> {
    const userProfile = await this.getUserProfile();

    const request: EngineRequest = {
      engine: "numerology",
      input: userProfile,
      options: {
        useCache: true,
        aiModel: "anthropic/claude-3-sonnet"
      }
    };

    return this.request<EngineResponse>("/engines/numerology/calculate", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  /**
   * Get biorhythm data for today
   */
  async getBiorhythm(date?: string): Promise<EngineResponse> {
    const userProfile = await this.getUserProfile();
    const targetDate = date || new Date().toISOString().split('T')[0];

    const request: EngineRequest = {
      engine: "biorhythm",
      input: {
        ...userProfile,
        targetDate
      },
      options: {
        useCache: true
      }
    };

    return this.request<EngineResponse>("/engines/biorhythm/calculate", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  /**
   * Get Human Design chart
   */
  async getHumanDesign(): Promise<EngineResponse> {
    const userProfile = await this.getUserProfile();

    const request: EngineRequest = {
      engine: "human_design",
      input: userProfile,
      options: {
        useCache: true,
        aiModel: "anthropic/claude-3-sonnet"
      }
    };

    return this.request<EngineResponse>("/engines/human-design/calculate", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  /**
   * Get Tarot reading
   */
  async getTarotReading(question?: string): Promise<EngineResponse> {
    const userProfile = await this.getUserProfile();

    const request: EngineRequest = {
      engine: "tarot",
      input: {
        ...userProfile,
        question: question || "What guidance does my soul need today?"
      },
      options: {
        useCache: false, // Tarot should be fresh
        aiModel: "anthropic/claude-3-sonnet",
        creativity: 1.8
      }
    };

    return this.request<EngineResponse>("/engines/tarot/calculate", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  /**
   * Get I-Ching reading
   */
  async getIChing(question?: string): Promise<EngineResponse> {
    const userProfile = await this.getUserProfile();

    const request: EngineRequest = {
      engine: "iching",
      input: {
        ...userProfile,
        question: question || "What wisdom does the ancient oracle offer?"
      },
      options: {
        useCache: false,
        aiModel: "anthropic/claude-3-sonnet"
      }
    };

    return this.request<EngineResponse>("/engines/iching/calculate", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  /**
   * Get comprehensive consciousness synthesis
   */
  async getConsciousnessSynthesis(engines: string[] = []): Promise<EngineResponse> {
    const userProfile = await this.getUserProfile();
    const defaultEngines = ["numerology", "biorhythm", "human_design"];
    const selectedEngines = engines.length > 0 ? engines : defaultEngines;

    const request = {
      engines: selectedEngines,
      input: userProfile,
      options: {
        aiModel: "anthropic/claude-3-sonnet",
        creativity: 1.5,
        synthesize: true
      }
    };

    return this.request<EngineResponse>("/engines/synthesis", {
      method: "POST",
      body: JSON.stringify(request),
    });
  }

  /**
   * Health check for the API
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request<{ status: string; timestamp: string }>("/health");
  }
}

// Singleton instance for the alpha version
export const alphaAPI = new AlphaAPIClient();
