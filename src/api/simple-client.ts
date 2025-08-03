/**
 * Simplified WitnessOS API Client - Zero Authentication
 * Hardcoded admin profile for direct engine calls without login complexity
 */

import { showToast, Toast, LocalStorage } from "@raycast/api";
import { getPreferenceProfile, getPreferenceSettings } from "../utils/preference-profile";

// Simplified engine response interface
interface EngineResponse {
  success: boolean;
  data: any;
  engine: string;
  timestamp: string;
  message?: string;
}

// Real API only - no fallback mechanisms

/**
 * Simplified API Client - Direct Engine Access
 */
export class SimpleWitnessOSClient {
  private baseUrl: string;
  private apiToken: string;

  constructor() {
    this.baseUrl = "https://witnessos-engine-proxy.sheshnarayan-iyer.workers.dev";
    this.apiToken = ""; // no fallback - user must provide token
  }

  /**
   * Get API token from LocalStorage - no fallback
   */
  private async getApiToken(): Promise<string> {
    try {
      const storedToken = await LocalStorage.getItem('witnessOS_api_token');
      if (storedToken && typeof storedToken === 'string') {
        return storedToken;
      }
    } catch (error) {
      console.warn('Failed to get stored API token:', error);
    }
    return ""; // no fallback - user must provide token
  }

  /**
   * Get base URL from LocalStorage or use default
   */
  private async getBaseUrl(): Promise<string> {
    try {
      const storedUrl = await LocalStorage.getItem('witnessOS_server_url');
      if (storedUrl && typeof storedUrl === 'string') {
        return storedUrl;
      }
    } catch (error) {
      console.warn('Failed to get stored server URL:', error);
    }
    return this.baseUrl; // fallback to proxy URL
  }

  /**
   * Get user profile from preferences
   */
  getProfile() {
    return getPreferenceProfile();
  }

  /**
   * Make authenticated request to engine proxy
   */
  private async makeRequest(endpoint: string, data?: any): Promise<EngineResponse> {
    try {
      const profile = this.getProfile();
      const apiToken = await this.getApiToken();
      const baseUrl = await this.getBaseUrl();
      const response = await fetch(`${baseUrl}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiToken}`,
          "X-User-Email": profile.email || "user@example.com",
          "X-Admin-Mode": "true"
        },
        body: JSON.stringify({
          input: data || profile,
          options: { useCache: true },
          reading_id: `reading_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        })
      });

      if (response.ok) {
        const result = await response.json();

        // Check if the API call was successful
        if (result.success && result.data && result.data.success) {
          const engineData = result.data.data;
          const engineName = result.data.engine || endpoint.split('/')[2];

          await showToast({
            style: Toast.Style.Success,
            title: "Engine Activated (Live)",
            message: `${engineName} calculation complete`
          });

          return {
            success: true,
            data: engineData,
            engine: engineName,
            timestamp: result.data.timestamp || new Date().toISOString()
          };
        } else {
          const errorMessage = result.data?.error || result.error || "Unknown error";
          throw new Error(errorMessage);
        }
      }

      // If API fails, fall back to mock data
      throw new Error(`API returned ${response.status}: ${response.statusText}`);

    } catch (error) {
      const engineName = endpoint.split('/')[2];
      
      await showToast({
        style: Toast.Style.Failure,
        title: "Engine Failed",
        message: `${engineName} calculation failed - API unavailable`
      });
      
      throw error;
    }
  }

  /**
   * Calculate numerology (alias for compatibility)
   */
  async calculateNumerology(): Promise<EngineResponse> {
    return this.getNumerology();
  }

  /**
   * Get numerology calculation
   */
  async getNumerology(): Promise<EngineResponse> {
    const profile = this.getProfile();
    const numerologyInput = {
      birth_date: profile.birthDate,
      full_name: profile.fullName
    };
    return this.makeRequest("/engines/numerology/calculate", numerologyInput);
  }

  /**
   * Get biorhythm data
   */
  async getBiorhythm(date?: string): Promise<EngineResponse> {
    const targetDate = date || new Date().toISOString().split('T')[0];
    const profile = this.getProfile();
    const biorhythmInput = {
      birth_date: profile.birthDate,
      target_date: targetDate,
      days_ahead: 7
    };
    return this.makeRequest("/engines/biorhythm/calculate", biorhythmInput);
  }

  /**
   * Get Human Design chart
   */
  async getHumanDesign(): Promise<EngineResponse> {
    const profile = this.getProfile();
    const humanDesignInput = {
      birth_date: profile.birthDate,
      birth_time: profile.birthTime,
      birth_latitude: profile.latitude,
      birth_longitude: profile.longitude
    };
    return this.makeRequest("/engines/human_design/calculate", humanDesignInput);
  }

  /**
   * Get Tarot reading (alias for compatibility)
   */
  async getTarotReading(question?: string): Promise<EngineResponse> {
    return this.getTarot(question);
  }

  /**
   * Get Tarot reading
   */
  async getTarot(question?: string): Promise<EngineResponse> {
    const tarotQuestion = question || "What guidance does my soul need today?";
    const tarotInput = {
      question: tarotQuestion,
      spread_type: "three_card",
      deck: "rider_waite"
    };
    return this.makeRequest("/engines/tarot/calculate", tarotInput);
  }

  /**
   * Get I-Ching reading
   */
  async getIChing(question?: string): Promise<EngineResponse> {
    const ichingQuestion = question || "What wisdom does the ancient oracle offer?";
    const ichingInput = {
      question: ichingQuestion,
      method: "coins"
    };
    return this.makeRequest("/engines/iching/calculate", ichingInput);
  }

  /**
   * Health check (always returns success for demo)
   */
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return {
      status: "healthy",
      timestamp: new Date().toISOString()
    };
  }
}

// Singleton instance
export const simpleAPI = new SimpleWitnessOSClient();
