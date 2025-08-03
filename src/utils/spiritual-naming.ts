// WitnessOS Raycast Extension - Spiritual Naming Utilities
// Japanese spiritual terminology and consciousness engine mappings

import { CONSCIOUSNESS_ENGINES } from "../types";

/**
 * Get spiritual display name for consciousness engine
 */
export function getConsciousnessName(engineId: string): string {
  const engine = CONSCIOUSNESS_ENGINES[engineId as keyof typeof CONSCIOUSNESS_ENGINES];
  return engine ? `${engine.japaneseName} (${engine.kanji})` : engineId;
}

/**
 * Alias for getConsciousnessName (for backward compatibility)
 */
export const getZanpakutoName = getConsciousnessName;

/**
 * Get English translation for consciousness engine
 */
export function getConsciousnessTranslation(engineId: string): string {
  const engine = CONSCIOUSNESS_ENGINES[engineId as keyof typeof CONSCIOUSNESS_ENGINES];
  return engine ? engine.translation : "Unknown Engine";
}

/**
 * Get spiritual icon for consciousness engine
 */
export function getConsciousnessIcon(engineId: string): string {
  const engine = CONSCIOUSNESS_ENGINES[engineId as keyof typeof CONSCIOUSNESS_ENGINES];
  return engine ? engine.icon : "⚔️";
}

/**
 * Get power tier for engine (basic, advanced, master)
 */
export function getConsciousnessTier(engineId: string): string {
  const engine = CONSCIOUSNESS_ENGINES[engineId as keyof typeof CONSCIOUSNESS_ENGINES];
  return engine ? engine.tier : "basic";
}

/**
 * Format engine name with Japanese and English
 */
export function formatConsciousnessDisplay(engineId: string): {
  japanese: string;
  kanji: string;
  english: string;
  icon: string;
  tier: string;
} {
  const engine = CONSCIOUSNESS_ENGINES[engineId as keyof typeof CONSCIOUSNESS_ENGINES];

  if (!engine) {
    return {
      japanese: engineId,
      kanji: "",
      english: engineId,
      icon: "⚔️",
      tier: "basic",
    };
  }

  return {
    japanese: engine.japaneseName,
    kanji: engine.kanji,
    english: engine.translation,
    icon: engine.icon,
    tier: engine.tier,
  };
}

/**
 * Get all engines by tier
 */
export function getEnginesByTier(tier: "basic" | "advanced" | "master") {
  return Object.entries(CONSCIOUSNESS_ENGINES)
    .filter(([_, engine]) => engine.tier === tier)
    .map(([id, engine]) => ({ id, ...engine }));
}

/**
 * Spiritual status messages
 */
export const SPIRITUAL_STATUS = {
  // Loading states with spiritual energy terminology
  CHARGING_REIATSU: "霊圧充填中... (Charging Spiritual Pressure...)",
  ACTIVATING_ENGINE: "エンジン発動中... (Activating Engine...)",
  PREPARING_SYNTHESIS: "合成準備中... (Preparing Synthesis...)",
  CHANNELING_REIRYOKU: "霊力集中中... (Channeling Spiritual Power...)",

  // Success states
  ENGINE_COMPLETE: "エンジン完了 (Engine Complete)",
  SYNTHESIS_ACHIEVED: "合成達成 (Synthesis Achieved)",
  REIATSU_STABLE: "霊圧安定 (Spiritual Pressure Stable)",

  // Error states
  REIATSU_UNSTABLE: "霊圧不安定 (Unstable Spiritual Pressure)",
  ENGINE_SEALED: "エンジン封印 (Engine Sealed)",
  SOUL_DISCONNECTED: "魂切断 (Soul Disconnected)",
} as const;

/**
 * Get spiritual status message for UI states
 */
export function getSpiritualStatus(state: "loading" | "success" | "error" | "idle"): string {
  switch (state) {
    case "loading":
      return SPIRITUAL_STATUS.CHARGING_REIATSU;
    case "success":
      return SPIRITUAL_STATUS.ENGINE_COMPLETE;
    case "error":
      return SPIRITUAL_STATUS.REIATSU_UNSTABLE;
    case "idle":
    default:
      return SPIRITUAL_STATUS.REIATSU_STABLE;
  }
}

/**
 * Spiritual action terminology
 */
export const SPIRITUAL_ACTIONS = {
  // Engine activation
  ACTIVATE_ENGINE: "エンジン解放 (Release Engine)",
  ACTIVATE_SYNTHESIS: "合成発動 (Activate Synthesis)",
  CHANNEL_POWER: "霊力を発射 (Fire Spiritual Power)",

  // Data operations
  REFRESH_REIATSU: "霊圧回復 (Recover Spiritual Pressure)",
  SYNC_CONSCIOUSNESS: "意識同期 (Synchronize Consciousness)",
  PURIFY_DATA: "データ浄化 (Purify Data)",

  // AI operations
  SUMMON_AI: "AI召喚 (Summon AI)",
  CONSCIOUSNESS_SYNTHESIS: "意識合成 (Consciousness Synthesis)",
  SPIRITUAL_GUIDANCE: "霊的指導 (Spiritual Guidance)",
} as const;

/**
 * Get action text with Japanese and English
 */
export function getSpiritualAction(action: keyof typeof SPIRITUAL_ACTIONS): string {
  return SPIRITUAL_ACTIONS[action];
}

/**
 * Power level indicators
 */
export const POWER_LEVELS = {
  SEALED: { level: 0, name: "封印 (Sealed)", color: "#808080" },
  BASIC: { level: 1, name: "基本 (Basic)", color: "#4A90E2" },
  ADVANCED: { level: 2, name: "上級 (Advanced)", color: "#FFD700" },
  MASTER: { level: 3, name: "達人 (Master)", color: "#FF6B6B" },
} as const;

/**
 * Get power level for spiritual energy percentage
 */
export function getPowerLevel(percentage: number): typeof POWER_LEVELS[keyof typeof POWER_LEVELS] {
  if (percentage >= 90) return POWER_LEVELS.MASTER;
  if (percentage >= 70) return POWER_LEVELS.ADVANCED;
  if (percentage >= 30) return POWER_LEVELS.BASIC;
  return POWER_LEVELS.SEALED;
}

/**
 * Spiritual energy descriptions
 */
export const ENERGY_DESCRIPTIONS = {
  VERY_HIGH: "霊圧極大 - Overwhelming spiritual presence",
  HIGH: "霊圧高 - Strong spiritual energy",
  MEDIUM: "霊圧中 - Balanced spiritual state", 
  LOW: "霊圧低 - Weakened spiritual energy",
  CRITICAL: "霊圧危険 - Critical spiritual state",
} as const;

/**
 * Get energy description based on value
 */
export function getEnergyDescription(value: number): string {
  if (value >= 0.8) return ENERGY_DESCRIPTIONS.VERY_HIGH;
  if (value >= 0.5) return ENERGY_DESCRIPTIONS.HIGH;
  if (value >= 0.0) return ENERGY_DESCRIPTIONS.MEDIUM;
  if (value >= -0.5) return ENERGY_DESCRIPTIONS.LOW;
  return ENERGY_DESCRIPTIONS.CRITICAL;
}

/**
 * Consciousness engine categories with Japanese names
 */
export const ENGINE_CATEGORIES = {
  FOUNDATIONAL: {
    japanese: "基礎エンジン",
    english: "Foundational Engines",
    description: "Core consciousness analysis tools",
    icon: "🏗️",
  },
  ADVANCED: {
    japanese: "上級エンジン", 
    english: "Advanced Engines",
    description: "Sophisticated spiritual analysis",
    icon: "⚡",
  },
  MYSTICAL: {
    japanese: "神秘エンジン",
    english: "Mystical Engines", 
    description: "Esoteric and divination tools",
    icon: "🔮",
  },
  AI_SYNTHESIS: {
    japanese: "AI合成エンジン",
    english: "AI Synthesis Engines",
    description: "Artificial intelligence consciousness fusion",
    icon: "👑",
  },
} as const;

/**
 * Get category display info
 */
export function getCategoryInfo(category: keyof typeof ENGINE_CATEGORIES) {
  return ENGINE_CATEGORIES[category];
}

/**
 * Spiritual time periods
 */
export const TIME_PERIODS = {
  DAWN: { japanese: "夜明け", english: "Dawn", hours: [5, 6, 7] },
  MORNING: { japanese: "朝", english: "Morning", hours: [8, 9, 10, 11] },
  NOON: { japanese: "正午", english: "Noon", hours: [12] },
  AFTERNOON: { japanese: "午後", english: "Afternoon", hours: [13, 14, 15, 16] },
  EVENING: { japanese: "夕方", english: "Evening", hours: [17, 18, 19] },
  NIGHT: { japanese: "夜", english: "Night", hours: [20, 21, 22, 23] },
  MIDNIGHT: { japanese: "真夜中", english: "Midnight", hours: [0, 1, 2, 3, 4] },
} as const;

/**
 * Get current spiritual time period
 */
export function getCurrentSpiritualTime() {
  const hour = new Date().getHours();
  
  for (const [key, period] of Object.entries(TIME_PERIODS)) {
    if (period.hours.includes(hour)) {
      return { key, ...period };
    }
  }
  
  return { key: "UNKNOWN", japanese: "不明", english: "Unknown", hours: [] };
}

/**
 * Format Japanese text with furigana-style display
 */
export function formatJapaneseText(japanese: string, kanji: string, english: string): string {
  return `${japanese} (${kanji}) - ${english}`;
}

/**
 * Validate Japanese text input
 */
export function isValidJapanese(text: string): boolean {
  // Check for hiragana, katakana, or kanji characters
  const japaneseRegex = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/;
  return japaneseRegex.test(text);
}

/**
 * Convert engine ID to display format
 */
export function engineIdToDisplay(engineId: string): string {
  return engineId
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}