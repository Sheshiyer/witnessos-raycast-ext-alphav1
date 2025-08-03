import { getPreferenceValues, LocalStorage } from "@raycast/api";
import { ExtensionPreferences } from "../types";

export class WitnessOSError extends Error {
  statusCode?: number;
  context?: any;

  constructor(message: string, options: { statusCode?: number; context?: any; cause?: Error } = {}) {
    super(message);
    this.name = 'WitnessOSError';
    this.statusCode = options.statusCode;
    this.context = options.context;
    if (options.cause) this.cause = options.cause;
  }
}

export class AuthManager {
  private static instance: AuthManager;
  private token: string | null = null;

  private constructor() {
    // Token will be loaded asynchronously
  }

  public static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager();
    }
    return AuthManager.instance;
  }

  async getValidToken(): Promise<string> {
    // Try LocalStorage first (where api-token-setup saves it)
    try {
      const storedToken = await LocalStorage.getItem('witnessOS_api_token');
      if (storedToken && typeof storedToken === 'string') {
        this.token = storedToken;
        return this.token;
      }
    } catch (error) {
      console.error('Failed to load token from LocalStorage:', error);
    }

    // Fallback to preferences
    if (!this.token) {
      const preferences = getPreferenceValues<ExtensionPreferences>();
      if (preferences.apiToken) {
        this.token = preferences.apiToken;
        return this.token;
      }
    }

    if (!this.token) {
      throw new WitnessOSError('API token not configured');
    }
    return this.token;
  }

  async refreshToken(): Promise<void> {
    // For API key, no refresh needed
  }

  clearTokens(): void {
    this.token = '';
  }
}