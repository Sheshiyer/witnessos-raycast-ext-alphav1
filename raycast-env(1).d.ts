/// <reference types="@raycast/api">

/* 🚧 🚧 🚧
 * This file is auto-generated from the extension's manifest.
 * Do not modify manually. Instead, update the `package.json` file.
 * 🚧 🚧 🚧 */

/* eslint-disable @typescript-eslint/ban-types */

type ExtensionPreferences = {
  /** API Base URL - WitnessOS API endpoint (leave empty for production) */
  "apiBaseUrl": string,
  /** Full Name - Your complete name for consciousness calculations */
  "fullName": string,
  /** Birth Date - Your birth date in YYYY-MM-DD format */
  "birthDate": string,
  /** Birth Time - Your birth time in HH:MM format (for Human Design) */
  "birthTime": string,
  /** Birth Location - Your birth location (for Human Design) */
  "birthLocation": string,
  /** Default AI Model - Preferred AI model for consciousness synthesis */
  "defaultAIModel": "anthropic/claude-3-sonnet" | "openai/gpt-4" | "meta-llama/llama-2-70b" | "google/gemini-pro",
  /** Enable Background Refresh - Automatically refresh consciousness data in the background */
  "enableBackgroundRefresh": boolean,
  /** Cache Timeout - How long to cache consciousness engine results */
  "cacheTimeout": "15" | "60" | "360" | "1440",
  /** Preferred Engines - Comma-separated list of preferred consciousness engines */
  "preferredEngines": string
}

/** Preferences accessible in all the extension's commands */
declare type Preferences = ExtensionPreferences

declare namespace Preferences {
  /** Preferences accessible in the `unified-consciousness-dashboard` command */
  export type UnifiedConsciousnessDashboard = ExtensionPreferences & {}
  /** Preferences accessible in the `ai-consciousness-chat` command */
  export type AiConsciousnessChat = ExtensionPreferences & {}
  /** Preferences accessible in the `real-time-consciousness-stream` command */
  export type RealTimeConsciousnessStream = ExtensionPreferences & {}
}

declare namespace Arguments {
  /** Arguments passed to the `unified-consciousness-dashboard` command */
  export type UnifiedConsciousnessDashboard = {}
  /** Arguments passed to the `ai-consciousness-chat` command */
  export type AiConsciousnessChat = {}
  /** Arguments passed to the `real-time-consciousness-stream` command */
  export type RealTimeConsciousnessStream = {}
}

