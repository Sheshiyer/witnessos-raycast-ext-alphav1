// WitnessOS Raycast Extension - Type Definitions
// Comprehensive TypeScript interfaces for consciousness engines and API responses

// Enhanced User Profile for comprehensive spiritual calculations
export interface UserProfile {
  // Basic Information
  fullName?: string;
  birthDate?: string; // YYYY-MM-DD format
  birthTime?: string; // HH:MM format
  birthLocation?: string;

  // Geographic Details
  latitude?: number;
  longitude?: number;
  timezone?: string; // e.g., "+05:30"

  // Vedic Astrology Details
  ayanamsha?: string; // e.g., "Lahiri"
  ayanamshaDegree?: string;

  // Personal Details
  gender?: "male" | "female" | "other";
  email?: string;
  phone?: string;

  // Spiritual Preferences
  preferredLanguage?: "english" | "hindi" | "sanskrit";
  spiritualTradition?: "vedic" | "western" | "chinese" | "mixed";

  // Human Design Specific
  humanDesignType?: string;
  humanDesignProfile?: string;
  humanDesignStrategy?: string;
  humanDesignAuthority?: string;

  // Vedic Astrology Specific
  ascendantSign?: string;
  moonSign?: string;
  sunSign?: string;
  nakshatra?: string;
  nakshatraLord?: string;
  nakshatraCharan?: number;

  // Additional Metadata
  profileSource?: "manual" | "admin" | "import";
  lastUpdated?: string;
  isVerified?: boolean;
}

export interface APIResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
  requestId?: string;
  cached?: boolean;
}

// Consciousness Engine Types
export interface EngineResult {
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

export interface ConsciousnessEngine {
  id: string;
  name: string;
  japaneseName: string;
  translation: string;
  description: string;
  tier: "basic" | "advanced" | "master";
  available: boolean;
  lastActivated?: string;
  spiritualPower: number;
  icon: string;
  category: string;
}

// Numerology Types (Kazuhana - 数花)
export interface NumerologyInput {
  birth_date: string;
  full_name: string;
}

export interface NumerologyResult {
  life_path: number;
  expression: number;
  soul_urge: number;
  personality: number;
  birth_day: number;
  life_path_description: string;
  expression_description: string;
  soul_urge_description: string;
  personality_description: string;
}

// Tarot Types (Mirai no Kagami - 未来の鏡)
export interface TarotInput {
  question: string;
  spread_type: "single" | "three_card" | "celtic_cross";
  deck?: string;
}

export interface TarotCard {
  name: string;
  suit?: string;
  number?: number;
  position: string;
  orientation: "upright" | "reversed";
  meaning: string;
  description: string;
}

export interface TarotResult {
  question: string;
  spread_type: string;
  cards: TarotCard[];
  interpretation: string;
  overall_message: string;
}

// Biorhythm Types (Seimei no Nami - 生命の波)
export interface BiorhythmInput {
  birth_date: string;
  target_date: string;
  days_ahead?: number;
}

export interface BiorhythmCycle {
  type: "physical" | "emotional" | "intellectual";
  value: number; // -1 to 1
  percentage: number; // 0 to 100
  phase: "high" | "rising" | "critical" | "falling" | "low";
  description: string;
  daysToNext: number;
}

export interface BiorhythmResult {
  target_date: string;
  physical: BiorhythmCycle;
  emotional: BiorhythmCycle;
  intellectual: BiorhythmCycle;
  overall_energy: number;
  recommendations: string[];
}

// I-Ching Types (Kodai no Koe - 古代の声)
export interface IChingInput {
  question: string;
  method?: "coins" | "yarrow" | "random";
}

export interface IChingResult {
  hexagram_number: number;
  hexagram_name: string;
  chinese_name: string;
  trigrams: {
    upper: string;
    lower: string;
  };
  interpretation: string;
  changing_lines?: number[];
  advice: string;
}

// Human Design Types (Tamashii no Sekkei - 魂の設計)
export interface HumanDesignInput {
  birth_date: string;
  birth_time: string;
  birth_location: string;
}

export interface HumanDesignResult {
  type: string;
  strategy: string;
  authority: string;
  profile: string;
  definition: string;
  centers: Record<string, boolean>;
  channels: string[];
  gates: number[];
  incarnation_cross: string;
}

// AI Integration Types
export interface AIModel {
  id: string;
  name: string;
  provider: string;
  description: string;
  capabilities: string[];
  cost: "low" | "medium" | "high";
}

export interface AIOptions {
  model?: string;
  creativity?: number;
  stream?: boolean;
  temperature?: number;
  maxTokens?: number;
}

export interface AIResult {
  response: string;
  model: string;
  tokens_used?: number;
  processing_time?: number;
  cached?: boolean;
}

// Workflow Types
export interface WorkflowResult {
  workflow_type: string;
  engines_used: string[];
  results: Record<string, any>;
  synthesis: {
    summary: string;
    detailed_interpretation: string;
    key_insights: string[];
    recommendations: string[];
    spiritual_guidance: string;
  };
  ai_enhanced?: boolean;
  model_used?: string;
}

// Batch Processing Types
export interface BatchCalculation {
  engine: string;
  input: any;
  options?: {
    useCache?: boolean;
    priority?: "low" | "normal" | "high";
  };
}

export interface BatchResult {
  results: EngineResult[];
  cached: boolean;
  timestamp: string;
  processing_time: number;
  engines_processed: number;
}

// Cache Types
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
  key: string;
}

// Form Types
export interface ConsciousnessFormValues {
  intention: string;
  engines: string[];
  aiModel: string;
  creativity: string;
  focusArea: string;
  forecastType?: string;
}

// UI Component Types
export interface EngineStatus {
  name: string;
  available: boolean;
  lastCalculated?: string;
  result?: any;
  error?: string;
  loading?: boolean;
}

export interface DashboardState {
  engines: EngineStatus[];
  loading: boolean;
  selectedEngines: string[];
  batchProcessing: boolean;
}

// Error Types
export interface WitnessOSError extends Error {
  code?: string;
  statusCode?: number;
  context?: Record<string, any>;
}

// Preferences Types
export interface ExtensionPreferences {
  apiToken: string;
  apiBaseUrl: string;
  fullName: string;
  birthDate: string;
  birthTime?: string;
  birthLocation?: string;
  defaultAIModel: string;
  enableBackgroundRefresh: boolean;
  cacheTimeout: string;
  preferredEngines: string[];
}

// Constants
export const CONSCIOUSNESS_ENGINES = {
  numerology: {
    id: "numerology",
    japaneseName: "Kazuhana",
    kanji: "数花",
    translation: "Number Flower",
    icon: "🌸",
    tier: "basic" as const,
  },
  tarot: {
    id: "tarot",
    japaneseName: "Mirai no Kagami",
    kanji: "未来の鏡",
    translation: "Mirror of Futures",
    icon: "🔮",
    tier: "basic" as const,
  },
  biorhythm: {
    id: "biorhythm",
    japaneseName: "Seimei no Nami",
    kanji: "生命の波",
    translation: "Life Wave",
    icon: "〰️",
    tier: "basic" as const,
  },
  iching: {
    id: "iching",
    japaneseName: "Kodai no Koe",
    kanji: "古代の声",
    translation: "Ancient Voice",
    icon: "☯️",
    tier: "advanced" as const,
  },
  human_design: {
    id: "human_design",
    japaneseName: "Tamashii no Sekkei",
    kanji: "魂の設計",
    translation: "Soul Blueprint",
    icon: "🎯",
    tier: "advanced" as const,
  },
  enneagram: {
    id: "enneagram",
    japaneseName: "Kyūkaku no Michi",
    kanji: "九角の道",
    translation: "Nine-Angled Path",
    icon: "⭐",
    tier: "advanced" as const,
  },
  vedic_astrology: {
    id: "vedic_astrology",
    japaneseName: "Jyotisha no Hikari",
    kanji: "ジョーティシャの光",
    translation: "Light of Wisdom",
    icon: "🕉️",
    tier: "advanced" as const,
  },
  gene_keys: {
    id: "gene_keys",
    japaneseName: "Idenshi no Kagi",
    kanji: "遺伝子の鍵",
    translation: "Genetic Keys",
    icon: "🧬",
    tier: "master" as const,
  },
  chakra_analysis: {
    id: "chakra_analysis",
    japaneseName: "Chakura no Bunseki",
    kanji: "チャクラの分析",
    translation: "Energy Center Analysis",
    icon: "🌈",
    tier: "basic" as const,
  },
  ai_synthesis: {
    id: "ai_synthesis",
    japaneseName: "Ishiki no Ōja",
    kanji: "意識の王者",
    translation: "Consciousness Sovereign",
    icon: "👑",
    tier: "master" as const,
  },
} as const;

export type EngineId = keyof typeof CONSCIOUSNESS_ENGINES;
