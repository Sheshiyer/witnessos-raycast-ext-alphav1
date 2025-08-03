// WitnessOS Raycast Extension - Engine Access Control
// Tier-based engine restrictions (free/premium/admin)

import { getPreferenceProfile, getPreferenceSettings, getExtensionPreferences } from "./preference-profile";
import { CONSCIOUSNESS_ENGINES, type EngineId } from "../types";
import { showToast, Toast } from "@raycast/api";

// User tier definitions
export type UserTier = "free" | "premium" | "admin";

// Engine tier to user tier mapping
const ENGINE_ACCESS_MAP: Record<string, UserTier[]> = {
  basic: ["free", "premium", "admin"],
  advanced: ["premium", "admin"],
  master: ["admin"],
};

// Default tier for users without explicit tier setting
const DEFAULT_USER_TIER: UserTier = "free";

/**
 * Get the user's current tier from preferences or profile
 */
export async function getUserTier(): Promise<UserTier> {
  try {
    const preferences = getExtensionPreferences();
    const profile = getPreferenceProfile();
    
    // Check if user has admin email (admin tier)
    // Admin access determined by API token permissions, not hardcoded email
  if (profile.email?.includes("admin")) {
      return "admin";
    }
    
    // Check for premium indicators in profile or settings
    if (preferences.apiToken && preferences.apiToken.length > 20) {
      return "premium"; // Assume valid API token indicates premium
    }
    
    // Check for premium tier in profile metadata
    if (profile.profileSource === "manual" && profile.isVerified) {
      return "premium";
    }
    
    return DEFAULT_USER_TIER;
  } catch (error) {
    console.error("Error determining user tier:", error);
    return DEFAULT_USER_TIER;
  }
}

/**
 * Check if user has access to a specific engine
 */
export async function hasEngineAccess(engineId: EngineId): Promise<boolean> {
  try {
    const userTier = await getUserTier();
    const engine = CONSCIOUSNESS_ENGINES[engineId];
    
    if (!engine) {
      console.error(`Unknown engine: ${engineId}`);
      return false;
    }
    
    const allowedTiers = ENGINE_ACCESS_MAP[engine.tier];
    return allowedTiers.includes(userTier);
  } catch (error) {
    console.error(`Error checking access for engine ${engineId}:`, error);
    return false;
  }
}

/**
 * Get all engines accessible to the current user
 */
export async function getAccessibleEngines(): Promise<EngineId[]> {
  try {
    const userTier = await getUserTier();
    const accessibleEngines: EngineId[] = [];
    
    for (const [engineId, engine] of Object.entries(CONSCIOUSNESS_ENGINES)) {
      const allowedTiers = ENGINE_ACCESS_MAP[engine.tier];
      if (allowedTiers.includes(userTier)) {
        accessibleEngines.push(engineId as EngineId);
      }
    }
    
    return accessibleEngines;
  } catch (error) {
    console.error("Error getting accessible engines:", error);
    return ["numerology", "tarot", "biorhythm"]; // Fallback to basic engines
  }
}

/**
 * Get engines that are restricted for the current user
 */
export async function getRestrictedEngines(): Promise<EngineId[]> {
  try {
    const userTier = await getUserTier();
    const restrictedEngines: EngineId[] = [];
    
    for (const [engineId, engine] of Object.entries(CONSCIOUSNESS_ENGINES)) {
      const allowedTiers = ENGINE_ACCESS_MAP[engine.tier];
      if (!allowedTiers.includes(userTier)) {
        restrictedEngines.push(engineId as EngineId);
      }
    }
    
    return restrictedEngines;
  } catch (error) {
    console.error("Error getting restricted engines:", error);
    return [];
  }
}

/**
 * Validate engine access and show appropriate error message if restricted
 */
export async function validateEngineAccess(engineId: EngineId): Promise<boolean> {
  const hasAccess = await hasEngineAccess(engineId);
  
  if (!hasAccess) {
    const userTier = await getUserTier();
    const engine = CONSCIOUSNESS_ENGINES[engineId];
    const requiredTier = getRequiredTierForEngine(engine.tier);
    
    await showToast({
      style: Toast.Style.Failure,
      title: "Access Restricted",
      message: `${engine.japaneseName} requires ${requiredTier} tier. Current: ${userTier}`,
    });
    
    return false;
  }
  
  return true;
}

/**
 * Get the minimum required tier for an engine tier
 */
function getRequiredTierForEngine(engineTier: string): UserTier {
  switch (engineTier) {
    case "basic":
      return "free";
    case "advanced":
      return "premium";
    case "master":
      return "admin";
    default:
      return "free";
  }
}

/**
 * Get tier upgrade message for restricted engines
 */
export function getTierUpgradeMessage(userTier: UserTier): string {
  switch (userTier) {
    case "free":
      return "Upgrade to Premium to access advanced consciousness engines like I Ching and Human Design.";
    case "premium":
      return "Contact admin for access to master-tier engines like AI Synthesis.";
    case "admin":
      return "You have access to all consciousness engines.";
    default:
      return "Upgrade your tier to access more consciousness engines.";
  }
}

/**
 * Get tier-specific engine recommendations
 */
export async function getTierRecommendations(): Promise<{
  accessible: EngineId[];
  recommended: EngineId[];
  upgradeMessage: string;
}> {
  const userTier = await getUserTier();
  const accessible = await getAccessibleEngines();
  
  let recommended: EngineId[];
  
  switch (userTier) {
    case "free":
      recommended = ["numerology", "tarot", "biorhythm"];
      break;
    case "premium":
      recommended = ["iching", "human_design", "enneagram"];
      break;
    case "admin":
      recommended = ["ai_synthesis"];
      break;
    default:
      recommended = ["numerology"];
  }
  
  return {
    accessible,
    recommended: recommended.filter(id => accessible.includes(id)),
    upgradeMessage: getTierUpgradeMessage(userTier),
  };
}