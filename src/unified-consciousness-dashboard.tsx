/**
 * Unified Consciousness Dashboard - WitnessOS Raycast Extension
 * Central hub for all consciousness exploration features
 */

import { List, ActionPanel, Action, Icon, Color, showToast, Toast, useNavigation, Form, LocalStorage, getPreferenceValues } from "@raycast/api";
import { useState, useEffect, useMemo, useCallback } from "react";
import { unifiedClient } from "./api/unified-client";
import { engineClients } from "./api/engine-clients";
import { getReadingHistory, getReadingStatistics } from "../reading-storage";
import type { UsageStatistics } from "../reading-storage";
import { getPreferenceProfile, hasCustomProfile, getPreferenceSettings } from "./utils/preference-profile";
import { getUserTier, getAccessibleEngines, validateEngineAccess, getTierRecommendations, type UserTier } from "./utils/engine-access-control";
import { CONSCIOUSNESS_ENGINES } from "./types";
import type { EngineId } from "./types";
import { SpiritualErrorBoundary } from "./components/EnhancedErrorHandling";
import { SpiritualProgressIndicator, SpiritualStatusBadge } from "./components/EnhancedVisualFeedback";
import { SpiritualNavigation } from "./components/EnhancedNavigation";
import BreathingExercise from "./components/BreathingExercise";

interface TokenFormValues {
  apiToken: string;
  serverUrl?: string;
}

interface Preferences {
  skipBreathingExercise: boolean;
  fullName: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  apiBaseUrl: string;
  enableBackgroundRefresh: boolean;
  cacheTimeout: number;
}

interface ConsciousnessProfile {
  userId: number;
  profile: {
    coreNumbers?: {
      lifePath?: number;
      expression?: number;
      soulUrge?: number;
      personality?: number;
    };
    humanDesign?: {
      type?: string;
      profile?: string;
      authority?: string;
    };
    preferences?: {
      favoriteEngines?: string[];
      direction?: string;
      card?: string;
    };
  };
  lastUpdated: string;
  completeness: number;
}

interface DashboardState {
  loading: boolean;
  statistics: UsageStatistics | null;
  recentReadings: number;
  error: string | null;
  profileSource: string;
  profileName: string;
  userTier: UserTier;
  accessibleEngines: string[];
  restrictedEngines: string[];
  hasValidToken: boolean;
  tokenChecked: boolean;
  consciousnessProfile: ConsciousnessProfile | null;
  profileLoading: boolean;
}

// Engine definitions now imported from centralized types
// Optimized engine processing with memoization
const createEnginesArray = () => Object.entries(CONSCIOUSNESS_ENGINES).map(([id, engine]) => ({
  id,
  name: engine.translation,
  japaneseName: engine.japaneseName,
  translation: engine.translation,
  description: `${engine.translation} consciousness analysis`,
  icon: engine.icon,
  color: engine.tier === "master" ? Color.Purple : engine.tier === "advanced" ? Color.Orange : Color.Blue,
  category: engine.tier === "basic" ? "core" as const : "advanced" as const
}));

const ENGINES_ARRAY = createEnginesArray();

const DASHBOARD_SECTIONS = [
  {
    id: "engines",
    title: "⚔️ Consciousness Engines",
    description: "Activate spiritual analysis tools"
  },
  {
    id: "history",
    title: "📚 Reading History",
    description: "View your consciousness journey"
  },
  {
    id: "timeline",
    title: "🗓️ Evolution Timeline",
    description: "Track spiritual growth milestones"
  },
  // {
  //   id: "ai_synthesis",
  //   title: "🤖 AI Synthesis",
  //   description: "Advanced consciousness analysis"
  // },
  {
    id: "profile",
    title: "👑 Profile Setup",
    description: "Configure consciousness data"
  }
];

// Optimized Engine Item Component to eliminate redundancy
const EngineItem = ({ engine, isAccessible, isRestricted, userTier, onExecute }: {
  engine: any;
  isAccessible: boolean;
  isRestricted: boolean;
  userTier: UserTier;
  onExecute: (engineId: string) => void;
}) => {
  const shortcutKey = useMemo(() => {
    switch (engine.id) {
      case "numerology": return "n";
      case "biorhythm": return "b";
      case "human_design": return "h";
      case "tarot": return "t";
      case "iching": return "i";
      default: return undefined;
    }
  }, [engine.id]);

  return (
    <List.Item
      key={engine.id}
      title={isRestricted ? `🔒 ${engine.japaneseName}` : engine.japaneseName}
      subtitle={`${engine.translation} - ${engine.description}${isRestricted ? " (Requires higher tier)" : ""}`}
      icon={engine.icon}
      accessories={[
        { text: isRestricted ? "Restricted" : engine.name }
      ]}
      actions={
        <ActionPanel>
          <Action
            title={isRestricted ? "View Access Requirements" : `Activate ${engine.translation}`}
            onAction={() => isRestricted ? 
              showToast({ style: Toast.Style.Failure, title: "Access Restricted", message: `${engine.name} requires ${userTier === "free" ? "premium" : "admin"} tier` }) :
              onExecute(engine.id)
            }
            icon={isRestricted ? Icon.Lock : Icon.Play}
            shortcut={!isRestricted && shortcutKey ? { modifiers: ["cmd"], key: shortcutKey } : undefined}
          />
        </ActionPanel>
      }
    />
  );
};

// Token validation function
const checkApiToken = async (): Promise<boolean> => {
  try {
    const token = await LocalStorage.getItem('witnessOS_api_token');
    
    // First check if token exists and is not empty
    if (!token || typeof token !== 'string' || token.trim().length === 0) {
      return false;
    }
    
    // Test the token by making a simple API call to a real endpoint
    try {
      // Use the engine proxy endpoint which we know works
      const response = await fetch('https://witnessos-engine-proxy.sheshnarayan-iyer.workers.dev/engines/numerology/calculate', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          input: {
            birth_date: '1990-01-01',
            full_name: 'Test User'
          }
        })
      });
      
      // If we get any response (even an error), the token is being accepted
      return response.status !== 401 && response.status !== 403;
    } catch (apiError) {
      // If API call fails completely, the token is invalid
      console.log('Token validation failed:', apiError);
      return false;
    }
  } catch {
    return false;
  }
};

// Helper function to create a mock user profile for demo purposes
const fetchUserProfile = async (userId: number = 1, forceRefresh: boolean = false): Promise<ConsciousnessProfile | null> => {
  try {
    // Return a mock profile since the API endpoint doesn't exist yet
    // This will be replaced when the actual user profile API is available
    const mockProfile: ConsciousnessProfile = {
      userId: userId,
      profile: {
        coreNumbers: {
          lifePath: 7,
          expression: 3,
          soulUrge: 5,
          personality: 2
        },
        humanDesign: {
          type: "Generator",
          profile: "3/5",
          authority: "Sacral"
        },
        preferences: {
          favoriteEngines: ["numerology", "iching"],
          direction: "North",
          card: "The Hermit"
        }
      },
      lastUpdated: new Date().toISOString(),
      completeness: 75
    };

    showToast({
      style: Toast.Style.Success,
      title: "Profile Loaded",
      message: `Mock consciousness profile loaded (${mockProfile.completeness}% complete)`
    });

    return mockProfile;

  } catch (error) {
    console.error("Failed to fetch user profile:", error);
    
    showToast({
      style: Toast.Style.Failure,
      title: "Profile Error",
      message: error instanceof Error ? error.message : "Failed to load consciousness profile"
    });
    
    return null;
  }
};

// Helper function to clear profile cache
const clearProfileCache = async (userId: number = 1): Promise<void> => {
  const cacheKey = `consciousness_profile_${userId}`;
  const cacheTimeKey = `consciousness_profile_time_${userId}`;
  
  try {
    await LocalStorage.removeItem(cacheKey);
    await LocalStorage.removeItem(cacheTimeKey);
    
    showToast({
      style: Toast.Style.Success,
      title: "Cache Cleared",
      message: "Profile cache has been cleared"
    });
  } catch (error) {
    console.error("Failed to clear profile cache:", error);
  }
};

// API Token Setup Component
function ApiTokenSetupComponent({ onTokenSaved }: { onTokenSaved: () => void }) {
  const [isLoading, setIsLoading] = useState(false);
  const { push } = useNavigation();

  const handleSubmit = async (values: TokenFormValues) => {
    if (!values.apiToken.trim()) {
      showToast({
        style: Toast.Style.Failure,
        title: "API Token Required",
        message: "Please enter your WitnessOS API token"
      });
      return;
    }

    setIsLoading(true);

    try {
      // Store API token securely using Raycast's LocalStorage
      await LocalStorage.setItem('witnessOS_api_token', values.apiToken);
      if (values.serverUrl) {
        await LocalStorage.setItem('witnessOS_server_url', values.serverUrl);
      }

      // Fetch user profile after successful token setup
      try {
        const profile = await fetchUserProfile(1, true); // Force refresh to get latest data
        if (profile) {
          showToast({
            style: Toast.Style.Success,
            title: "Profile Loaded",
            message: `Welcome! Your profile is ${profile.completeness}% complete`
          });
        }
      } catch (profileError) {
        console.error("Failed to load profile after token setup:", profileError);
        // Don't block the flow if profile loading fails
      }

      const preferences = getPreferenceValues<Preferences>();
        // Skip breathing exercise if user has enabled the preference
        const shouldSkipBreathing = preferences.skipBreathingExercise;

      showToast({
        style: Toast.Style.Success,
        title: "Token Saved",
        message: shouldSkipBreathing ? "Initializing consciousness dashboard..." : "Starting consciousness initialization..."
      });

      if (shouldSkipBreathing) {
        // Refresh the dashboard to load with the new token
        onTokenSaved();
      } else {
        // Navigate to breathing exercise with background loading
        push(<BreathingExercise />);
      }

    } catch (error) {
      showToast({
        style: Toast.Style.Failure,
        title: "Setup Failed",
        message: error instanceof Error ? error.message : "Unknown error occurred"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="🌸 Begin Consciousness Journey"
            onSubmit={handleSubmit}
          />
        </ActionPanel>
      }
    >
      <Form.Description text="Welcome to WitnessOS: Consciousness Analysis Platform" />
      
      <Form.Separator />
      
      <Form.TextField
        id="apiToken"
        title="🔑 API Token"
        placeholder="Enter your WitnessOS API token"
        info="Your secure authentication token for accessing consciousness engines"
      />
      
      <Form.TextField
        id="serverUrl"
        title="🌐 Server URL (Optional)"
        placeholder="https://api.witnessos.com"
        info="Custom server endpoint (leave empty for default)"
      />
      
      <Form.Separator />
      
      <Form.Description text="🧘‍♀️ After setup, you'll experience a guided breathing exercise while we initialize your consciousness engines in the background." />
    </Form>
  );
}

function UnifiedConsciousnessDashboardComponent() {
  const [state, setState] = useState<DashboardState>({
    loading: true,
    statistics: null,
    recentReadings: 0,
    error: null,
    profileSource: "Loading...",
    profileName: "Loading...",
    userTier: "free",
    accessibleEngines: [],
    restrictedEngines: [],
    hasValidToken: false,
    tokenChecked: false,
    consciousnessProfile: null,
    profileLoading: false
  });

  const { push } = useNavigation();
  const client = useMemo(() => unifiedClient, []);

  // Memoized engine categories for performance
  const { coreEngines, advancedEngines } = useMemo(() => {
    const core = ENGINES_ARRAY.filter(e => e.category === "core");
    const advanced = ENGINES_ARRAY.filter(e => e.category === "advanced");
    return { coreEngines: core, advancedEngines: advanced };
  }, []);

  /**
   * Check API token and load dashboard data - optimized with useCallback
   */
  const loadDashboardData = useCallback(async () => {
    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      // First check if we have a valid API token
      const hasToken = await checkApiToken();
      
      if (!hasToken) {
        setState(prev => ({
          ...prev,
          hasValidToken: false,
          tokenChecked: true,
          loading: false
        }));
        return;
      }

      // Fetch consciousness profile after token validation
      setState(prev => ({ ...prev, profileLoading: true }));
      const consciousnessProfile = await fetchUserProfile(1, false);
      
      // Get profile information
      const profile = getPreferenceProfile();
      const isCustom = hasCustomProfile();
      
      // Get tier and access control information
      const [userTier, accessibleEngines, statistics, recentReadings] = await Promise.all([
        getUserTier(),
        getAccessibleEngines(),
        getReadingStatistics("30d"),
        getReadingHistory({ limit: 10, timeRange: "7d" })
      ]);
      
      // Calculate restricted engines
       const allEngineIds = Object.keys(CONSCIOUSNESS_ENGINES);
       const restrictedEngines = allEngineIds.filter(id => !accessibleEngines.includes(id as any));

      setState(prev => ({
        ...prev,
        statistics,
        recentReadings: recentReadings.length,
        profileSource: consciousnessProfile ? "WitnessOS API" : (isCustom ? "Raycast Preferences" : "Admin Profile"),
        profileName: consciousnessProfile?.profile?.preferences?.favoriteEngines?.[0] ? 
          `${profile.fullName} (${consciousnessProfile.profile.preferences.favoriteEngines[0]} Focus)` : 
          profile.fullName || "Unknown",
        userTier,
        accessibleEngines,
        restrictedEngines,
        hasValidToken: true,
        tokenChecked: true,
        consciousnessProfile,
        profileLoading: false,
        loading: false
      }));

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setState(prev => ({
        ...prev,
        loading: false,
        profileLoading: false,
        error: errorMessage
      }));
    }
  }, []);

  /**
   * Refresh statistics data - optimized with useCallback
   */
  const refreshStatistics = useCallback(async () => {
    try {
      const [statistics, recentReadings] = await Promise.all([
        getReadingStatistics("30d"),
        getReadingHistory({ limit: 10, timeRange: "7d" })
      ]);
      
      setState(prev => ({
        ...prev,
        statistics,
        recentReadings: recentReadings.length
      }));
    } catch (error) {
      console.error('Failed to refresh statistics:', error);
    }
  }, []);

  /**
   * Execute consciousness engine - optimized with useCallback
   */
  const executeEngine = useCallback(async (engineId: string) => {
    try {
      // Validate engine access first
      const hasAccess = await validateEngineAccess(engineId as any);
      if (!hasAccess) {
        return; // validateEngineAccess already shows error toast
      }

      await showToast({
        style: Toast.Style.Animated,
        title: "Activating Engine...",
        message: `Starting ${CONSCIOUSNESS_ENGINES[engineId as EngineId]?.japaneseName}`
      });

      let result;
      switch (engineId) {
        case "numerology":
          // Use mock data for demo - in real implementation, get user birth data
          result = await engineClients.numerology.calculateReading(
            "1990-01-01", // Mock birth date
            "Demo User"   // Mock name
          );
          break;
        case "biorhythm":
          result = await engineClients.biorhythm.calculateBiorhythm(
            "1990-01-01" // Mock birth date
          );
          break;
        case "human_design":
          result = await engineClients.humanDesign.generateChart(
            "1990-01-01",    // Mock birth date
            "12:00",         // Mock birth time
            "New York, NY"   // Mock birth location
          );
          break;
        case "tarot":
          result = await engineClients.tarot.getReading(
            "What guidance do I need today?", // Default question
            "three-card"
          );
          break;
        case "iching":
          result = await engineClients.iching.castHexagram(
            "What should I focus on today?" // Default question
          );
          break;
        default:
          throw new Error(`Engine ${engineId} not implemented`);
      }

      // Refresh statistics after new reading
      await refreshStatistics();

      // Navigate to result view
      push(<EngineResultView engine={engineId} result={result} />);

    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Engine Activation Failed",
        message: error instanceof Error ? error.message : "Unknown error"
      });
    }
  }, [client, push, refreshStatistics]);

  /**
   * Navigate to section - optimized with useCallback
   */
  const navigateToSection = useCallback((sectionId: string) => {
    switch (sectionId) {
      case "history":
        // Import and navigate to reading history
        import("./reading-history-dashboard").then(module => {
          push(<module.default />);
        });
        break;
      case "timeline":
        // Import and navigate to timeline
        import("./consciousness-timeline").then(module => {
          push(<module.default />);
        });
        break;
      // case "ai_synthesis":
      //   // Import and navigate to AI synthesis
      //   import("./ai-synthesis-dashboard").then(module => {
      //     push(<module.default />);
      //   });
      //   break;
      case "profile":
        // Import and navigate to profile setup
        import("./user-profile-setup").then(module => {
          push(<module.default />);
        });
        break;
    }
  }, [push]);

  /**
   * Load data on mount
   */
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Show token setup if no valid token is found
  if (state.tokenChecked && !state.hasValidToken) {
    return <ApiTokenSetupComponent onTokenSaved={() => loadDashboardData()} />;
  }

  return (
    <List
      isLoading={state.loading}
      searchBarPlaceholder="Search consciousness features..."
      actions={
        <ActionPanel>
          <Action
            title="Refresh Dashboard"
            onAction={loadDashboardData}
            icon={Icon.ArrowClockwise}
            shortcut={{ modifiers: ["cmd"], key: "r" }}
          />
          <Action
            title="Refresh Statistics"
            onAction={refreshStatistics}
            icon={Icon.BarChart}
            shortcut={{ modifiers: ["cmd", "shift"], key: "r" }}
          />
          <Action 
            title="Refresh Profile" 
            onAction={async () => {
              setState(prev => ({ ...prev, profileLoading: true }));
              const profile = await fetchUserProfile(1, true); // Force refresh
              const preferences = getPreferenceValues<Preferences>();
              setState(prev => ({ 
                ...prev, 
                consciousnessProfile: profile,
                profileLoading: false,
                profileName: profile?.profile?.preferences?.favoriteEngines?.[0] ? 
                  `${preferences.fullName} (${profile.profile.preferences.favoriteEngines[0]} Focus)` : 
                  preferences.fullName || "Unknown User",
                profileSource: profile ? "WitnessOS API" : "Local Preferences"
              }));
            }} 
            icon={Icon.Person} 
            shortcut={{ modifiers: ["cmd"], key: "p" }}
          />
          <Action 
            title="Clear Profile Cache" 
            onAction={() => clearProfileCache(1)} 
            icon={Icon.Trash} 
            style={Action.Style.Destructive}
            shortcut={{ modifiers: ["cmd", "shift"], key: "c" }}
          />
        </ActionPanel>
      }
    >
      {/* Enhanced Status Section */}
      <List.Section title="🌸 Spiritual Status">
        <List.Item
          title="Current Energy State"
          subtitle={`Active Sessions: ${state.accessibleEngines.length} | Recent Readings: ${state.recentReadings}`}
          icon={{ source: "🔮", tintColor: Color.Green }}
          accessories={[
            {
              tag: {
                value: state.loading ? "Processing" : "Ready",
                color: state.loading ? Color.Orange : Color.Green,
              },
            },
          ]}
        />
        <List.Item
          title="WitnessOS Platform"
          subtitle={`${state.statistics?.totalReadings || 0} total readings • ${state.recentReadings} recent • ${state.statistics?.streakDays || 0} day streak`}
          icon={Icon.Person}
          accessories={[
            { text: state.statistics ? `${(state.statistics.successRate * 100).toFixed(1)}% success` : "Loading..." }
          ]}
          actions={
            <ActionPanel>
              <Action
                title="View Statistics"
                onAction={() => navigateToSection("history")}
                icon={Icon.BarChart}
                shortcut={{ modifiers: ["cmd"], key: "s" }}
              />
            </ActionPanel>
          }
        />
        <List.Item
          title={`Active Profile: ${state.profileName}`}
          subtitle={`Source: ${state.profileSource}`}
          icon={Icon.PersonCircle}
          accessories={[
            {
              tag: {
                value: hasCustomProfile() ? "Custom" : "Default",
                color: hasCustomProfile() ? Color.Blue : Color.SecondaryText,
              },
            },
          ]}
          actions={
            <ActionPanel>
              <Action
                title="Configure Profile"
                onAction={() => navigateToSection("profile")}
                icon={Icon.Gear}
                shortcut={{ modifiers: ["cmd"], key: "p" }}
              />
            </ActionPanel>
          }
        />
        <List.Item
          title={`Access Tier: ${state.userTier.toUpperCase()}`}
          subtitle={`${state.accessibleEngines.length} engines available • ${state.restrictedEngines.length} restricted`}
          icon={state.userTier === "admin" ? "👑" : state.userTier === "premium" ? "⭐" : "🆓"}
          accessories={[
            {
              tag: {
                value: `${state.accessibleEngines.length}/${Object.keys(CONSCIOUSNESS_ENGINES).length}`,
                color: state.userTier === "admin" ? Color.Purple : state.userTier === "premium" ? Color.Orange : Color.Blue,
              },
            },
          ]}
          actions={
            <ActionPanel>
              <Action
                title="View Tier Details"
                onAction={() => showToast({ style: Toast.Style.Success, title: "Tier Info", message: `Current: ${state.userTier} • Accessible: ${state.accessibleEngines.join(", ")}` })}
                icon={Icon.Info}
                shortcut={{ modifiers: ["cmd"], key: "t" }}
              />
            </ActionPanel>
          }
        />
      </List.Section>

      {/* Core Consciousness Engines - Optimized */}
      <List.Section title="Core Consciousness Engines">
        {coreEngines.map((engine) => {
          const isAccessible = state.accessibleEngines.includes(engine.id);
          const isRestricted = state.restrictedEngines.includes(engine.id);
          
          return (
            <EngineItem
              key={engine.id}
              engine={engine}
              isAccessible={isAccessible}
              isRestricted={isRestricted}
              userTier={state.userTier}
              onExecute={executeEngine}
            />
          );
        })}
      </List.Section>

      {/* Advanced Consciousness Engines - Optimized */}
      <List.Section title="Advanced Consciousness Engines">
        {advancedEngines.map((engine) => {
          const isAccessible = state.accessibleEngines.includes(engine.id);
          const isRestricted = state.restrictedEngines.includes(engine.id);
          
          return (
            <EngineItem
              key={engine.id}
              engine={engine}
              isAccessible={isAccessible}
              isRestricted={isRestricted}
              userTier={state.userTier}
              onExecute={executeEngine}
            />
          );
        })}
      </List.Section>

      {/* AI Consciousness Engines - Commented out */}
      {/* {aiEngines.length > 0 && (
        <List.Section title="AI Consciousness Engines">
          {aiEngines.map((engine) => {
            const isAccessible = state.accessibleEngines.includes(engine.id);
            const isRestricted = state.restrictedEngines.includes(engine.id);
            
            return (
              <EngineItem
                key={engine.id}
                engine={engine}
                isAccessible={isAccessible}
                isRestricted={isRestricted}
                userTier={state.userTier}
                onExecute={executeEngine}
              />
            );
          })}
        </List.Section>
      )} */}

      {/* Consciousness Profile Section */}
      {state.consciousnessProfile && (
        <List.Section title="Consciousness Profile">
          <List.Item
            title={`Profile Completeness: ${state.consciousnessProfile.completeness}%`}
            subtitle={`Last updated: ${new Date(state.consciousnessProfile.lastUpdated).toLocaleDateString()}`}
            icon={Icon.Person}
            accessories={[
              { text: state.profileLoading ? "Loading..." : "Loaded" },
              { icon: state.profileLoading ? Icon.Clock : Icon.CheckCircle }
            ]}
          />
          {state.consciousnessProfile.profile.coreNumbers && (
            <List.Item
              title="Core Numbers"
              subtitle={`Life Path: ${state.consciousnessProfile.profile.coreNumbers.lifePath || 'N/A'}, Expression: ${state.consciousnessProfile.profile.coreNumbers.expression || 'N/A'}`}
              icon={Icon.Calculator}
            />
          )}
          {state.consciousnessProfile.profile.humanDesign && (
            <List.Item
              title="Human Design"
              subtitle={`${state.consciousnessProfile.profile.humanDesign.type || 'Unknown'} - ${state.consciousnessProfile.profile.humanDesign.profile || 'Unknown'}`}
              icon={Icon.Compass}
            />
          )}
          {state.consciousnessProfile.profile.preferences?.favoriteEngines && (
            <List.Item
              title="Favorite Engines"
              subtitle={state.consciousnessProfile.profile.preferences.favoriteEngines.join(", ")}
              icon={Icon.Star}
            />
          )}
        </List.Section>
      )}

      {/* Dashboard Features - Optimized */}
      <List.Section title="Consciousness Features">
        {DASHBOARD_SECTIONS.filter(s => s.id !== "engines").map((section) => {
          const cleanTitle = section.title.split(" ").slice(1).join(" ");
          return (
            <List.Item
              key={section.id}
              title={cleanTitle}
              subtitle={section.description}
              icon={Icon.ArrowRight}
              accessories={[
                { text: "Navigate" }
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title={`Open ${cleanTitle}`}
                    onAction={() => navigateToSection(section.id)}
                    icon={Icon.ArrowRight}
                  />
                </ActionPanel>
              }
            />
          );
        })}
      </List.Section>

      {/* Quick Stats - Optimized with better conditional rendering */}
      {state.statistics && state.statistics.favoriteEngines.length > 0 && (
        <List.Section title="📈 Quick Statistics">
          {state.statistics.favoriteEngines.length > 0 && (
            <List.Item
              title="Favorite Engines"
              subtitle={state.statistics.favoriteEngines.slice(0, 3).join(", ")}
              icon="⭐"
              accessories={[{ text: `Top ${Math.min(3, state.statistics.favoriteEngines.length)}` }]}
            />
          )}
          {state.statistics.peakUsageHours.length > 0 && (
            <List.Item
              title="Peak Usage Hours"
              subtitle={`${state.statistics.peakUsageHours.slice(0, 2).join(":00, ")}:00`}
              icon="🕐"
              accessories={[{ text: "Optimal times" }]}
            />
          )}
        </List.Section>
      )}
    </List>
  );
}

/**
 * Engine Result View Component
 */
function EngineResultView({ engine, result }: { engine: string; result: any }) {
  const engineInfo = ENGINES_ARRAY.find(e => e.id === engine);
  
  const markdown = `
# ${engineInfo?.icon} ${engineInfo?.japaneseName}
*${engineInfo?.translation} - ${engineInfo?.description}*

## Result

${result.data?.formatted_output || JSON.stringify(result.data, null, 2)}

---
*Generated: ${new Date().toLocaleString()}*
  `;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard
            title="Copy Result"
            content={markdown}
          />
        </ActionPanel>
      }
    />
  );
}

// Import Detail component
import { Detail } from "@raycast/api";

/**
 * Main dashboard component wrapped with error boundary
 */
export default function UnifiedConsciousnessDashboard() {
  return (
    <SpiritualErrorBoundary
      onError={(error) => {
        console.error("Dashboard error:", error);
        showToast({
          style: Toast.Style.Failure,
          title: "🌊 Spiritual Disturbance",
          message: error.message
        });
      }}
    >
      <UnifiedConsciousnessDashboardComponent />
    </SpiritualErrorBoundary>
  );
}
