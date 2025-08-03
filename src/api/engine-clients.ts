// WitnessOS Raycast Extension - Engine-Specific API Clients
// Specialized clients for each consciousness engine with optimized caching and validation

import { unifiedClient, UnifiedAPIClient } from "./unified-client";
import { configManager } from "./config-manager";

// Base interfaces for engine responses
interface BaseEngineResponse {
  success: boolean;
  timestamp: number;
  engine: string;
}

interface NumerologyResponse extends BaseEngineResponse {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  interpretation: string;
  strengths: string[];
  challenges: string[];
}

interface TarotResponse extends BaseEngineResponse {
  cards: Array<{
    name: string;
    suit: string;
    meaning: string;
    reversed: boolean;
    position: string;
  }>;
  spread: string;
  interpretation: string;
  guidance: string;
}

interface HumanDesignResponse extends BaseEngineResponse {
  type: string;
  strategy: string;
  authority: string;
  profile: string;
  centers: Record<string, boolean>;
  gates: number[];
  channels: number[];
  interpretation: string;
}

interface BiorhythmResponse extends BaseEngineResponse {
  physical: number;
  emotional: number;
  intellectual: number;
  intuitive: number;
  date: string;
  interpretation: string;
  recommendations: string[];
}

interface IChingResponse extends BaseEngineResponse {
  hexagram: {
    number: number;
    name: string;
    symbol: string;
    meaning: string;
  };
  lines: Array<{
    position: number;
    type: 'yin' | 'yang';
    changing: boolean;
    meaning: string;
  }>;
  interpretation: string;
  guidance: string;
}

/**
 * Base class for engine-specific clients
 */
abstract class BaseEngineClient {
  protected client: UnifiedAPIClient;
  protected engineName: string;
  protected defaultCacheTTL: number;

  constructor(engineName: string) {
    this.client = unifiedClient;
    this.engineName = engineName;
    this.defaultCacheTTL = configManager.getEngineTTL(engineName);
  }

  /**
   * Validate input parameters (to be implemented by each engine)
   */
  protected abstract validateInput(input: any): { valid: boolean; errors: string[] };

  /**
   * Transform response data (to be implemented by each engine)
   */
  protected abstract transformResponse<T>(data: any): T;

  /**
   * Generate cache key for engine-specific requests
   */
  protected generateCacheKey(method: string, params: any): string {
    const paramString = JSON.stringify(params);
    return `${this.engineName}:${method}:${paramString}`;
  }

  /**
   * Execute engine request with validation and transformation
   */
  protected async executeEngineRequest<T>(
    endpoint: string,
    params: any,
    method: string = 'POST'
  ): Promise<T> {
    // Validate input
    const validation = this.validateInput(params);
    if (!validation.valid) {
      throw new Error(`Invalid input: ${validation.errors.join(', ')}`);
    }

    // Make request
    const response = await this.client.request(endpoint, {
      method: method as any,
      body: params,
      cacheTTL: this.defaultCacheTTL
    });

    if (!response.success) {
      throw new Error(response.error || 'Engine request failed');
    }

    // Transform and return response
    return this.transformResponse<T>(response.data);
  }
}

/**
 * Numerology Engine Client
 */
export class NumerologyClient extends BaseEngineClient {
  constructor() {
    super('numerology');
  }

  protected validateInput(input: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!input.birthDate) {
      errors.push('Birth date is required');
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(input.birthDate)) {
      errors.push('Birth date must be in YYYY-MM-DD format');
    }
    
    if (!input.fullName || typeof input.fullName !== 'string') {
      errors.push('Full name is required and must be a string');
    }

    return { valid: errors.length === 0, errors };
  }

  protected transformResponse<T>(data: any): T {
    return {
      ...data,
      engine: this.engineName,
      timestamp: Date.now()
    } as T;
  }

  /**
   * Calculate numerology reading
   */
  async calculateReading(birthDate: string, fullName: string): Promise<NumerologyResponse> {
    return this.executeEngineRequest<NumerologyResponse>(
      '/api/numerology/calculate',
      { birthDate, fullName },
      'POST'
    );
  }

  /**
   * Get life path number only
   */
  async getLifePath(birthDate: string): Promise<{ lifePath: number; meaning: string }> {
    return this.executeEngineRequest(
      '/api/numerology/life-path',
      { birthDate },
      'POST'
    );
  }
}

/**
 * Tarot Engine Client
 */
export class TarotClient extends BaseEngineClient {
  constructor() {
    super('tarot');
  }

  protected validateInput(input: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!input.question || typeof input.question !== 'string') {
      errors.push('Question is required and must be a string');
    }
    
    if (input.spread && !['single', 'three-card', 'celtic-cross'].includes(input.spread)) {
      errors.push('Invalid spread type');
    }

    return { valid: errors.length === 0, errors };
  }

  protected transformResponse<T>(data: any): T {
    return {
      ...data,
      engine: this.engineName,
      timestamp: Date.now()
    } as T;
  }

  /**
   * Get tarot reading
   */
  async getReading(question: string, spread: string = 'three-card'): Promise<TarotResponse> {
    return this.executeEngineRequest<TarotResponse>(
      '/api/tarot/reading',
      { question, spread },
      'POST'
    );
  }

  /**
   * Get daily card
   */
  async getDailyCard(): Promise<{ card: any; guidance: string }> {
    const cacheKey = `daily-card:${new Date().toISOString().split('T')[0]}`;
    
    return this.executeEngineRequest(
      '/api/tarot/daily',
      {},
      'GET'
    );
  }
}

/**
 * Human Design Engine Client
 */
export class HumanDesignClient extends BaseEngineClient {
  constructor() {
    super('human-design');
  }

  protected validateInput(input: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!input.birthDate) {
      errors.push('Birth date is required');
    }
    
    if (!input.birthTime) {
      errors.push('Birth time is required');
    }
    
    if (!input.birthLocation) {
      errors.push('Birth location is required');
    }

    return { valid: errors.length === 0, errors };
  }

  protected transformResponse<T>(data: any): T {
    return {
      ...data,
      engine: this.engineName,
      timestamp: Date.now()
    } as T;
  }

  /**
   * Generate Human Design chart
   */
  async generateChart(
    birthDate: string,
    birthTime: string,
    birthLocation: string
  ): Promise<HumanDesignResponse> {
    return this.executeEngineRequest<HumanDesignResponse>(
      '/api/human-design/chart',
      { birthDate, birthTime, birthLocation },
      'POST'
    );
  }

  /**
   * Get type information only
   */
  async getType(birthDate: string, birthTime: string, birthLocation: string): Promise<{ type: string; strategy: string }> {
    return this.executeEngineRequest(
      '/api/human-design/type',
      { birthDate, birthTime, birthLocation },
      'POST'
    );
  }
}

/**
 * Biorhythm Engine Client
 */
export class BiorhythmClient extends BaseEngineClient {
  constructor() {
    super('biorhythm');
  }

  protected validateInput(input: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!input.birthDate) {
      errors.push('Birth date is required');
    }
    
    if (input.targetDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.targetDate)) {
      errors.push('Target date must be in YYYY-MM-DD format');
    }

    return { valid: errors.length === 0, errors };
  }

  protected transformResponse<T>(data: any): T {
    return {
      ...data,
      engine: this.engineName,
      timestamp: Date.now()
    } as T;
  }

  /**
   * Calculate biorhythm for specific date
   */
  async calculateBiorhythm(
    birthDate: string,
    targetDate?: string
  ): Promise<BiorhythmResponse> {
    const date = targetDate || new Date().toISOString().split('T')[0];
    
    return this.executeEngineRequest<BiorhythmResponse>(
      '/api/biorhythm/calculate',
      { birthDate, targetDate: date },
      'POST'
    );
  }

  /**
   * Get biorhythm trend for date range
   */
  async getTrend(
    birthDate: string,
    startDate: string,
    endDate: string
  ): Promise<{ dates: string[]; values: BiorhythmResponse[] }> {
    return this.executeEngineRequest(
      '/api/biorhythm/trend',
      { birthDate, startDate, endDate },
      'POST'
    );
  }
}

/**
 * I Ching Engine Client
 */
export class IChingClient extends BaseEngineClient {
  constructor() {
    super('iching');
  }

  protected validateInput(input: any): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    if (!input.question || typeof input.question !== 'string') {
      errors.push('Question is required and must be a string');
    }
    
    if (input.method && !['coins', 'yarrow', 'random'].includes(input.method)) {
      errors.push('Invalid divination method');
    }

    return { valid: errors.length === 0, errors };
  }

  protected transformResponse<T>(data: any): T {
    return {
      ...data,
      engine: this.engineName,
      timestamp: Date.now()
    } as T;
  }

  /**
   * Cast I Ching hexagram
   */
  async castHexagram(
    question: string,
    method: string = 'coins'
  ): Promise<IChingResponse> {
    return this.executeEngineRequest<IChingResponse>(
      '/api/iching/cast',
      { question, method },
      'POST'
    );
  }

  /**
   * Get hexagram by number
   */
  async getHexagram(number: number): Promise<{ hexagram: any; meaning: string }> {
    if (number < 1 || number > 64) {
      throw new Error('Hexagram number must be between 1 and 64');
    }
    
    return this.executeEngineRequest(
      `/api/iching/hexagram/${number}`,
      {},
      'GET'
    );
  }
}

// Export singleton instances
export const numerologyClient = new NumerologyClient();
export const tarotClient = new TarotClient();
export const humanDesignClient = new HumanDesignClient();
export const biorhythmClient = new BiorhythmClient();
export const ichingClient = new IChingClient();

// Export all clients as a collection
export const engineClients = {
  numerology: numerologyClient,
  tarot: tarotClient,
  humanDesign: humanDesignClient,
  biorhythm: biorhythmClient,
  iching: ichingClient
};