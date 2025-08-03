// WitnessOS Raycast Extension - Configuration Constants
// Spiritual consciousness platform naming system and application constants

import { Color } from "@raycast/api";

// Spiritual Color Scheme
export const SPIRITUAL_COLORS = {
  CONSCIOUSNESS_BLUE: "#1E3A8A",
  SPIRITUAL_CYAN: "#00FFFF",
  ENLIGHTENMENT_GOLD: "#FFD700",
  MASTER_PURPLE: "#8A2BE2",
  ADEPT_SILVER: "#C0C0C0",
  ENERGY_RED: "#DC143C",
  PURITY_WHITE: "#F8F8FF",
} as const;

// Raycast Color Mappings
export const UI_COLORS = {
  PRIMARY: Color.Blue,
  SUCCESS: Color.Green,
  WARNING: Color.Yellow,
  ERROR: Color.Red,
  SECONDARY: Color.SecondaryText,
  ACCENT: Color.Purple,
} as const;

// API Configuration
export const API_CONFIG = {
  BASE_URL: "https://api.witnessos.space",
  STAGING_URL: "https://api-staging.witnessos.space",
  TIMEOUT: 30000,
  MAX_RETRIES: 3,
  RATE_LIMIT: {
    REQUESTS_PER_MINUTE: 60,
    TOKENS_PER_MINUTE: 100000,
  },
} as const;

// Cache Configuration
export const CACHE_CONFIG = {
  DEFAULT_TTL: 60, // minutes
  ENGINE_TTL: {
    numerology: 24 * 60,      // 24 hours
    human_design: 24 * 60,    // 24 hours  
    biorhythm: 60,            // 1 hour
    tarot: 30,                // 30 minutes
    iching: 60,               // 1 hour
    enneagram: 24 * 60,       // 24 hours
    ai_synthesis: 15,         // 15 minutes
  },
  MAX_MEMORY_ENTRIES: 100,
} as const;

// AI Model Configuration
export const AI_MODELS = [
  {
    id: "anthropic/claude-3-sonnet",
    name: "Claude 3 Sonnet",
    provider: "Anthropic",
    description: "Balanced performance for spiritual guidance",
    capabilities: ["reasoning", "creativity", "analysis"],
    cost: "medium" as const,
    icon: "⚔️",
  },
  {
    id: "openai/gpt-4",
    name: "GPT-4",
    provider: "OpenAI", 
    description: "Advanced reasoning for complex consciousness analysis",
    capabilities: ["reasoning", "creativity", "analysis", "code"],
    cost: "high" as const,
    icon: "🌟",
  },
  {
    id: "meta-llama/llama-2-70b",
    name: "Llama 2 70B",
    provider: "Meta",
    description: "Open-source model for spiritual insights",
    capabilities: ["reasoning", "creativity"],
    cost: "low" as const,
    icon: "🦙",
  },
  {
    id: "google/gemini-pro",
    name: "Gemini Pro", 
    provider: "Google",
    description: "Multimodal AI for comprehensive guidance",
    capabilities: ["reasoning", "creativity", "analysis", "multimodal"],
    cost: "medium" as const,
    icon: "💎",
  },
] as const;

// Spiritual Terminology for UI
export const SPIRITUAL_TERMS = {
  ACTIONS: {
    ACTIVATE: "Kakusei wo Kaihō", // 覚醒を解放 - Release Awakening
    CALCULATE: "Reiryoku wo Hassha", // 霊力を発射 - Fire Spiritual Power
    SYNTHESIZE: "Ishiki Gōsei", // 意識合成 - Consciousness Synthesis
    REFRESH: "Reiatsu Kaifuku", // 霊圧回復 - Spiritual Pressure Recovery
  },
  STATUS: {
    LOADING: "Reiryoku Jūten-chū", // 霊力充填中 - Charging Spiritual Power
    COMPLETE: "Kakusei Kanryō", // 覚醒完了 - Awakening Complete
    ERROR: "Reiatsu Fuantei", // 霊圧不安定 - Unstable Spiritual Pressure
    OFFLINE: "Tamashii Setsudan", // 魂切断 - Soul Disconnected
  },
  POWER_LEVELS: {
    BASIC: "基本", // Basic Level
    ADVANCED: "上級", // Advanced Level
    MASTER: "達人", // Master Level
    REIATSU: "霊圧", // Spiritual Pressure
    REIRYOKU: "霊力", // Spiritual Power
  },
} as const;

// Focus Areas for Spiritual Guidance
export const FOCUS_AREAS = [
  { id: "general", name: "General Guidance", icon: "🌟" },
  { id: "career", name: "Career & Purpose", icon: "💼" },
  { id: "relationships", name: "Relationships", icon: "❤️" },
  { id: "spiritual", name: "Spiritual Growth", icon: "🙏" },
  { id: "health", name: "Health & Wellness", icon: "🌱" },
  { id: "creativity", name: "Creativity & Expression", icon: "🎨" },
  { id: "finances", name: "Finances & Abundance", icon: "💰" },
  { id: "family", name: "Family & Home", icon: "🏠" },
] as const;

// Forecast Types
export const FORECAST_TYPES = [
  { id: "daily", name: "Daily Guidance", icon: "☀️", description: "Today's consciousness insights" },
  { id: "weekly", name: "Weekly Overview", icon: "📅", description: "7-day spiritual forecast" },
  { id: "monthly", name: "Monthly Insights", icon: "🌙", description: "Month-long guidance cycle" },
  { id: "custom", name: "Custom Reading", icon: "🔮", description: "Personalized timeframe" },
] as const;

// Creativity Levels for AI
export const CREATIVITY_LEVELS = [
  { value: "0.5", name: "Focused", icon: "🎯", description: "Precise, analytical responses" },
  { value: "1.0", name: "Balanced", icon: "⚖️", description: "Balanced creativity and logic" },
  { value: "1.5", name: "Creative", icon: "🎨", description: "Enhanced creative insights" },
  { value: "2.0", name: "Mystical", icon: "🔮", description: "Maximum spiritual creativity" },
] as const;

// Engine Categories
export const ENGINE_CATEGORIES = {
  FOUNDATIONAL: "foundational",
  ADVANCED: "advanced", 
  MYSTICAL: "mystical",
  AI_POWERED: "ai_powered",
} as const;

// Keyboard Shortcuts
export const SHORTCUTS = {
  ACTIVATE_ENGINE: { modifiers: ["cmd"], key: "enter" },
  VIEW_DETAILS: { modifiers: ["cmd"], key: "d" },
  COPY_RESULT: { modifiers: ["cmd"], key: "c" },
  REFRESH_DATA: { modifiers: ["cmd"], key: "r" },
  SAVE_READING: { modifiers: ["cmd"], key: "s" },
  SHARE_READING: { modifiers: ["cmd"], key: "e" },
  BACK_TO_LIST: { modifiers: ["cmd"], key: "b" },
  COPY_JSON: { modifiers: ["cmd"], key: "j" },
  COPY_SUMMARY: { modifiers: ["cmd", "shift"], key: "c" },
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  NO_API_TOKEN: "No valid API token found. Please configure in preferences.",
  NETWORK_ERROR: "Network connection failed. Please check your internet connection.",
  RATE_LIMITED: "API rate limit exceeded. Please wait before making more requests.",
  INVALID_INPUT: "Invalid input provided. Please check your data and try again.",
  ENGINE_UNAVAILABLE: "This consciousness engine is currently unavailable.",
  AI_MODEL_ERROR: "AI model is currently unavailable. Please try a different model.",
  CACHE_ERROR: "Cache operation failed. Data may not be saved locally.",
  AUTHENTICATION_FAILED: "Authentication failed. Please reconfigure your API token.",
} as const;

// Success Messages  
export const SUCCESS_MESSAGES = {
  ENGINE_CALCULATED: "Consciousness engine activated successfully!",
  BATCH_COMPLETE: "Batch calculation completed successfully!",
  AI_SYNTHESIS_COMPLETE: "AI consciousness synthesis complete!",
  DATA_CACHED: "Results cached for faster future access.",
  READING_SAVED: "Spiritual reading saved to history.",
  PREFERENCES_UPDATED: "Preferences updated successfully.",
} as const;

// Loading Messages
export const LOADING_MESSAGES = {
  ACTIVATING_ENGINE: "Activating consciousness engine...",
  CHANNELING_ENERGY: "Channeling spiritual energy...",
  PROCESSING_BATCH: "Processing multiple engines...",
  AI_SYNTHESIS: "AI synthesizing consciousness data...",
  LOADING_GUIDANCE: "Loading daily guidance...",
  REFRESHING_DATA: "Refreshing consciousness data...",
} as const;

// Default Preferences
export const DEFAULT_PREFERENCES = {
  API_BASE_URL: API_CONFIG.BASE_URL,
  DEFAULT_AI_MODEL: "anthropic/claude-3-sonnet",
  ENABLE_BACKGROUND_REFRESH: true,
  CACHE_TIMEOUT: "60",
  PREFERRED_ENGINES: ["numerology", "biorhythm", "tarot"],
  DEFAULT_CREATIVITY: "1.5",
  DEFAULT_FOCUS_AREA: "general",
  DEFAULT_FORECAST_TYPE: "daily",
} as const;

// Animation Durations (in milliseconds)
export const ANIMATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  LOADING_PULSE: 1000,
} as const;

// Grid Sizes
export const GRID_SIZES = {
  LARGE: 3,
  MEDIUM: 5, 
  SMALL: 8,
} as const;

// File Extensions for Export
export const EXPORT_FORMATS = {
  JSON: ".json",
  MARKDOWN: ".md", 
  TEXT: ".txt",
  PDF: ".pdf",
} as const;

// Regex Patterns
export const PATTERNS = {
  DATE: /^\d{4}-\d{2}-\d{2}$/,
  TIME: /^\d{2}:\d{2}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  API_TOKEN: /^[A-Za-z0-9_-]+$/,
} as const;

// Environment Detection
export const ENVIRONMENT = {
  isDevelopment: process.env.NODE_ENV === "development",
  isProduction: process.env.NODE_ENV === "production",
  isStaging: process.env.NODE_ENV === "staging",
} as const;
