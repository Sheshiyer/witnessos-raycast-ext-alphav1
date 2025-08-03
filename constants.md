# 🌊 WitnessOS Raycast Extension - Development Constants & Guidelines

**Fundamental guiding principles and constants for the entire development lifecycle**

---

## 🔑 **Core Authentication & API Configuration**

### **Primary API Configuration**
```typescript
// API configuration - tokens are provided via user preferences
const API_CONFIG = {
  ENGINE_PROXY_URL: 'https://witnessos-engine-proxy.sheshnarayan-iyer.workers.dev',
  DEFAULT_TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RATE_LIMIT_DELAY: 1000
};
```

### **Authentication Method**
- **ACTIVE**: Bearer token authentication via API key
- **DEPRECATED**: Remove any OAuth, JWT, or alternative auth methods
- **Headers**: `Authorization: Bearer {API_TOKEN}`

### **Rate Limiting (Admin Tier)**
- Per Minute: 1,000 requests
- Per Hour: 50,000 requests
- Per Day: 500,000 requests

---

## 🧠 **Consciousness Engine Constants**

### **Available Engines (Verified Working)**
```typescript
const CONSCIOUSNESS_ENGINES = {
  // Core Engines (Always Available)
  NUMEROLOGY: 'numerology',
  HUMAN_DESIGN: 'human_design',
  BIORHYTHM: 'biorhythm',
  TAROT: 'tarot',
  ICHING: 'iching',
  
  // Advanced Engines
  GENE_KEYS: 'gene_keys',
  ENNEAGRAM: 'enneagram',
  VIMSHOTTARI: 'vimshottari',
  SACRED_GEOMETRY: 'sacred_geometry',
  
  // Enterprise Engines
  SIGIL_FORGE: 'sigil_forge'
};
```

### **Engine Categories & Access Tiers**
```typescript
const ENGINE_TIERS = {
  SOUL_KING: ['sigil_forge'],
  CAPTAIN: ['gene_keys', 'enneagram', 'vimshottari', 'sacred_geometry'],
  ZANPAKUTO: ['numerology', 'human_design', 'biorhythm', 'tarot', 'iching']
};
```

### **Japanese-Inspired Engine Names**
```typescript
const ZANPAKUTO_NAMES = {
  numerology: {
    japanese: 'Kazuhana',
    kanji: '数花',
    translation: 'Number Flower',
    icon: '🌸'
  },
  tarot: {
    japanese: 'Mirai no Kagami',
    kanji: '未来の鏡',
    translation: 'Mirror of Future',
    icon: '🔮'
  },
  biorhythm: {
    japanese: 'Seimei no Nami',
    kanji: '生命の波',
    translation: 'Waves of Life',
    icon: '〰️'
  },
  iching: {
    japanese: 'Kodai no Koe',
    kanji: '古代の声',
    translation: 'Ancient Voice',
    icon: '☯️'
  },
  human_design: {
    japanese: 'Tamashii no Sekkei',
    kanji: '魂の設計',
    translation: 'Soul Design',
    icon: '🎯'
  },
  gene_keys: {
    japanese: 'Iden no Kagi',
    kanji: '遺伝の鍵',
    translation: 'Genetic Keys',
    icon: '🗝️'
  },
  enneagram: {
    japanese: 'Kyūkaku no Michi',
    kanji: '九角の道',
    translation: 'Nine-Pointed Path',
    icon: '⭐'
  },
  sigil_forge: {
    japanese: 'Ishiki no Ōja',
    kanji: '意識の王者',
    translation: 'King of Consciousness',
    icon: '👑'
  }
};
```

---

## 🎨 **Design System Constants**

### **WitnessOS Color Palette**
```typescript
const WITNESSOS_COLORS = {
  // Primary Colors (Japanese-inspired)
  SOUL_REAPER_BLUE: '#1E3A8A',
  SPIRITUAL_CYAN: '#00FFFF',
  BANKAI_GOLD: '#FFD700',
  HOLLOW_PURPLE: '#8B5CF6',
  QUINCY_WHITE: '#FFFFFF',
  
  // Tier Colors
  SOUL_KING_TIER: '#FFD700',    // Gold
  CAPTAIN_TIER: '#8B5CF6',      // Purple
  ZANPAKUTO_TIER: '#1E3A8A',    // Blue
  
  // Status Colors
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  ERROR: '#EF4444',
  INFO: '#3B82F6'
};
```

### **Icon System**
```typescript
const WITNESSOS_ICONS = {
  // Core Icons
  EXTENSION: '⚔️',
  CONSCIOUSNESS: '🌊',
  SPIRITUAL: '✨',
  WISDOM: '🔮',
  ENERGY: '⚡',
  
  // Engine Status
  ACTIVE: '🟢',
  INACTIVE: '🔴',
  LOADING: '🟡',
  
  // Actions
  CALCULATE: '⚔️',
  VIEW: '👁️',
  SAVE: '💾',
  SHARE: '📤',
  REFRESH: '🔄'
};
```

---

## 📊 **Data Storage & Persistence**

### **LocalStorage Keys**
```typescript
const STORAGE_KEYS = {
  READINGS_LIST: 'readings_list',
  USER_PROFILE: 'user_profile',
  PREFERENCES: 'user_preferences',
  CACHE_PREFIX: 'cache_',
  READING_PREFIX: 'reading_',
  STATS: 'usage_statistics'
};
```

### **Reading Record Structure**
```typescript
interface ReadingRecord {
  id: string;
  userId: number;
  engineName: string;
  inputParameters: Record<string, any>;
  result: any;
  metadata: {
    source: 'raycast_extension';
    timestamp: string;
    executionTime: number;
    version: string;
  };
}
```

### **Storage Limits**
```typescript
const STORAGE_LIMITS = {
  MAX_READINGS_STORED: 1000,
  MAX_CACHE_AGE_MS: 24 * 60 * 60 * 1000, // 24 hours
  MAX_READING_SIZE_KB: 100,
  CLEANUP_THRESHOLD: 900 // Clean when 90% full
};
```

---

## 🤖 **AI Integration Constants**

### **Supported AI Models**
```typescript
const AI_MODELS = {
  CLAUDE_SONNET: 'anthropic/claude-3-sonnet',
  GPT_4: 'openai/gpt-4',
  LLAMA_70B: 'meta-llama/llama-2-70b',
  GEMINI_PRO: 'google/gemini-pro'
};
```

### **Creativity Levels**
```typescript
const CREATIVITY_LEVELS = {
  FOCUSED: 0.5,
  BALANCED: 1.0,
  CREATIVE: 1.5,
  MYSTICAL: 2.0
};
```

### **AI Prompt Templates**
```typescript
const AI_PROMPTS = {
  CONSCIOUSNESS_SYNTHESIS: 'Synthesize consciousness insights from multiple spiritual engines',
  DAILY_GUIDANCE: 'Generate daily spiritual guidance based on consciousness readings',
  ENGINE_INTERPRETATION: 'Interpret {engineName} results with mystical wisdom',
  SPIRITUAL_ADVICE: 'Provide spiritual advice for {focusArea} based on consciousness data'
};
```

---

## 🔧 **Development Configuration**

### **Raycast API Version**
```typescript
const RAYCAST_CONFIG = {
  API_VERSION: '^1.59.0',
  UTILS_VERSION: '^1.10.0',
  MIN_RAYCAST_VERSION: '1.59.0',
  EXTENSION_VERSION: '1.0.0'
};
```

### **TypeScript Configuration**
```typescript
const TS_CONFIG = {
  TARGET: 'ES2020',
  MODULE: 'CommonJS',
  STRICT: true,
  INCLUDE: ['src/**/*', 'raycast-env.d.ts']
};
```

### **Build Constants**
```typescript
const BUILD_CONFIG = {
  MAX_BUNDLE_SIZE_MB: 10,
  OPTIMIZATION_LEVEL: 'production',
  SOURCE_MAPS: false,
  TREE_SHAKING: true
};
```

---

## 🌐 **API Endpoint Constants**

### **Engine Endpoints**
```typescript
const API_ENDPOINTS = {
  // Engine Calculations
  CALCULATE_ENGINE: '/engines/{engineName}/calculate',
  ENGINE_HEALTH: '/engines',
  SYSTEM_HEALTH: '/health',
  
  // Reading Persistence
  STORE_READING: '/api/readings/store',
  GET_HISTORY: '/api/readings/history',
  GET_READING: '/api/readings/{readingId}',
  GET_STATS: '/api/readings/stats',
  
  // Workflows
  DAILY_GUIDANCE: '/api/workflows/daily-guidance',
  BATCH_CALCULATE: '/api/workflows/batch-calculate',
  
  // User Profile
  CONSCIOUSNESS_PROFILE: '/api/user/consciousness-profile',
  UPDATE_PROFILE: '/api/user/consciousness-profile',
  
  // Analytics
  LOG_ACTION: '/api/analytics/action',
  USER_STATS: '/api/analytics/user-stats',
  USAGE_PATTERNS: '/api/analytics/patterns'
};
```

### **HTTP Status Codes**
```typescript
const HTTP_STATUS = {
  SUCCESS: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  RATE_LIMITED: 429,
  SERVER_ERROR: 500
};
```

---

## 📱 **UI Component Constants**

### **Component Sizes**
```typescript
const UI_SIZES = {
  GRID: {
    SMALL: 'small',
    MEDIUM: 'medium',
    LARGE: 'large'
  },
  LIST_ITEM_HEIGHT: 64,
  DETAIL_WIDTH: 800,
  FORM_WIDTH: 600
};
```

### **Animation Durations**
```typescript
const ANIMATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500,
  LOADING_SPINNER: 1000
};
```

### **Keyboard Shortcuts**
```typescript
const SHORTCUTS = {
  CALCULATE: { modifiers: ['cmd'], key: 'enter' },
  VIEW_DETAILS: { modifiers: ['cmd'], key: 'd' },
  COPY: { modifiers: ['cmd'], key: 'c' },
  REFRESH: { modifiers: ['cmd'], key: 'r' },
  BACK: { modifiers: ['cmd'], key: 'b' },
  SAVE: { modifiers: ['cmd'], key: 's' }
};
```

---

## 🚨 **Error Handling Constants**

### **Error Codes**
```typescript
const ERROR_CODES = {
  INVALID_INPUT: 'INVALID_INPUT',
  CALCULATION_FAILED: 'CALCULATION_FAILED',
  UNAUTHORIZED: 'UNAUTHORIZED',
  RATE_LIMITED: 'RATE_LIMITED',
  ENGINE_UNAVAILABLE: 'ENGINE_UNAVAILABLE',
  STORAGE_FAILED: 'STORAGE_FAILED',
  NETWORK_ERROR: 'NETWORK_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR'
};
```

### **Error Messages**
```typescript
const ERROR_MESSAGES = {
  [ERROR_CODES.INVALID_INPUT]: 'Invalid input parameters provided',
  [ERROR_CODES.CALCULATION_FAILED]: 'Engine calculation failed',
  [ERROR_CODES.UNAUTHORIZED]: 'Authentication failed - check API token',
  [ERROR_CODES.RATE_LIMITED]: 'Rate limit exceeded - please wait',
  [ERROR_CODES.ENGINE_UNAVAILABLE]: 'Consciousness engine temporarily unavailable',
  [ERROR_CODES.STORAGE_FAILED]: 'Failed to store reading result',
  [ERROR_CODES.NETWORK_ERROR]: 'Network connection error',
  [ERROR_CODES.UNKNOWN_ERROR]: 'An unexpected error occurred'
};
```

---

## 💾 **Storage & Persistence Configuration**

### **Reading Storage Constants**
```typescript
const STORAGE_CONFIG = {
  LOCAL_STORAGE_KEY: 'witnessos_readings',
  LOCAL_ACTIONS_KEY: 'witnessos_actions',
  MAX_LOCAL_READINGS: 100,
  EXTENSION_VERSION: '1.0.0',
  SOURCE_IDENTIFIER: 'raycast_extension',
  SYNC_BATCH_SIZE: 10,
  OFFLINE_RETENTION_DAYS: 30
};
```

### **API Endpoints for Storage**
```typescript
const STORAGE_ENDPOINTS = {
  STORE_READING: '/api/readings/store',
  GET_HISTORY: '/api/readings/history',
  GET_READING: '/api/readings',
  GET_STATS: '/api/readings/stats',
  LOG_ACTION: '/api/analytics/action',
  USER_STATS: '/api/analytics/user-stats'
};
```

### **User Profile Configuration**
```typescript
// User profiles are now fetched from API using authentication tokens
// No hardcoded profile data - all user information comes from API endpoints
const PROFILE_CONFIG = {
  CACHE_TTL_HOURS: 24,
  FETCH_TIMEOUT_MS: 10000,
  RETRY_ATTEMPTS: 3,
  AUTO_REFRESH_ON_TOKEN_SETUP: true
};
```

### **Engine Access Tiers**
```typescript
const ACCESS_TIERS = {
  FREE_TIER_ENGINES: ['numerology', 'biorhythm', 'iching'],
  PREMIUM_TIER_ENGINES: ['tarot', 'human_design'],
  ADMIN_TIER_ENGINES: ['all_engines'],
  ENTERPRISE_ENGINES: ['sigil_forge', 'gene_keys', 'enneagram']
};
```

### **Reading Metadata Standards**
```typescript
const READING_METADATA = {
  REQUIRED_FIELDS: ['source', 'timestamp', 'executionTime', 'version'],
  SOURCE_VALUES: ['raycast_extension'],
  TIMESTAMP_FORMAT: 'ISO_8601',
  EXECUTION_TIME_UNIT: 'milliseconds'
};
```

---

## 📈 **Performance Constants**

### **Timeouts & Limits**
```typescript
const PERFORMANCE = {
  API_TIMEOUT_MS: 30000,
  CACHE_TTL_MS: 3600000, // 1 hour
  DEBOUNCE_DELAY_MS: 300,
  MAX_CONCURRENT_REQUESTS: 5,
  RETRY_DELAY_MS: 1000,
  MAX_RETRY_ATTEMPTS: 3
};
```

### **Memory Limits**
```typescript
const MEMORY_LIMITS = {
  MAX_CACHE_SIZE_MB: 50,
  MAX_READING_HISTORY: 1000,
  CLEANUP_INTERVAL_MS: 300000 // 5 minutes
};
```

---

## 🔒 **Security Constants**

### **Data Protection**
```typescript
const SECURITY = {
  ENCRYPTION_ALGORITHM: 'AES-256-GCM',
  TOKEN_EXPIRY_HOURS: 24,
  SESSION_TIMEOUT_MS: 3600000, // 1 hour
  SECURE_HEADERS: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block'
  }
};
```

### **Validation Rules**
```typescript
const VALIDATION = {
  MIN_NAME_LENGTH: 2,
  MAX_NAME_LENGTH: 100,
  DATE_FORMAT: 'YYYY-MM-DD',
  TIME_FORMAT: 'HH:mm',
  LATITUDE_RANGE: [-90, 90],
  LONGITUDE_RANGE: [-180, 180]
};
```

---

## 📝 **Development Guidelines**

### **Code Standards**
1. **Authentication**: Always use Bearer token method with current API key
2. **Error Handling**: Implement comprehensive error boundaries
3. **Performance**: Use caching and debouncing for API calls
4. **UI Consistency**: Follow Japanese-inspired design system
5. **Storage**: Auto-store all successful calculations
6. **Analytics**: Log all user actions for insights

### **File Structure Standards**
```
src/
├── api/           # API clients and utilities
├── components/    # Reusable UI components
├── commands/      # Raycast command implementations
├── config/        # Configuration files
├── hooks/         # Custom React hooks
├── tools/         # Engine-specific tools
├── types/         # TypeScript type definitions
└── utils/         # Utility functions
```

### **Naming Conventions**
- **Files**: kebab-case (e.g., `consciousness-dashboard.tsx`)
- **Components**: PascalCase (e.g., `ConsciousnessForm`)
- **Functions**: camelCase (e.g., `calculateEngine`)
- **Constants**: SCREAMING_SNAKE_CASE (e.g., `API_BASE_URL`)
- **Types**: PascalCase (e.g., `ReadingRecord`)

---

## 🎯 **Version Control & Deployment**

### **Version Numbering**
- **Format**: MAJOR.MINOR.PATCH (e.g., 1.0.0)
- **Major**: Breaking changes
- **Minor**: New features
- **Patch**: Bug fixes

### **Release Process**
1. Update version in `package.json`
2. Update `CHANGELOG.md`
3. Run `npm run build` and test
4. Create git tag
5. Submit to Raycast Store

---

**🌊 This document serves as the single source of truth for WitnessOS Raycast Extension development. All code should reference these constants and follow these guidelines throughout the development lifecycle.**

*Last Updated: January 30, 2025*
*Version: 1.0.0*