// WitnessOS Raycast Extension - Preference-Based Profile System
// Allows users to override admin profile via Raycast preferences

import { getPreferenceValues as getRaycastPreferences } from "@raycast/api";
import { UserProfile, ExtensionPreferences } from "../types";
// Admin profile system removed - using API token authentication only

/**
 * Get user profile from Raycast preferences
 * @returns UserProfile with preference values or defaults
 */
export function getPreferenceProfile(): UserProfile {
  try {
    const preferences = getRaycastPreferences<ExtensionPreferences>();
    
    // Create profile from preferences with sensible defaults
    const profile: UserProfile = {
      fullName: preferences.fullName || "User",
      birthDate: preferences.birthDate || "1990-01-01",
      birthTime: preferences.birthTime || "12:00",
      birthLocation: preferences.birthLocation || "Unknown",
      latitude: 0, // Will be determined by API
      longitude: 0, // Will be determined by API
      timezone: "+00:00", // Will be determined by API
      profileSource: "manual",
      lastUpdated: new Date().toISOString(),
      isVerified: false,
      preferredLanguage: "english",
      spiritualTradition: "mixed",
    };
    
    return profile;
  } catch (error) {
    console.error('Error loading preference profile:', error);
    // Return minimal profile if preferences fail
    return {
      fullName: "User",
      birthDate: "1990-01-01",
      birthTime: "12:00",
      birthLocation: "Unknown",
      latitude: 0,
      longitude: 0,
      timezone: "+00:00",
      profileSource: "manual",
      lastUpdated: new Date().toISOString(),
      isVerified: false,
      preferredLanguage: "english",
      spiritualTradition: "mixed",
    };
  }
}

/**
 * Check if user has customized their profile via preferences
 * @returns boolean indicating if any preferences are set
 */
export function hasCustomProfile(): boolean {
  try {
    const preferences = getRaycastPreferences<ExtensionPreferences>();
    
    // Check if any profile-related preferences are customized
    return !!(preferences.fullName || 
             preferences.birthDate || 
             preferences.birthTime || 
             preferences.birthLocation);
  } catch (error) {
    return false;
  }
}

/**
 * Get preference values for display purposes
 * @returns ExtensionPreferences object
 */
export function getExtensionPreferences(): ExtensionPreferences {
  try {
    return getRaycastPreferences<ExtensionPreferences>();
  } catch (error) {
    console.error('Error getting preference values:', error);
    return {
      apiToken: '',
      apiBaseUrl: 'https://api.witnessos.space',
      fullName: '',
      birthDate: '',
      defaultAIModel: 'anthropic/claude-3-sonnet',
      enableBackgroundRefresh: true,
      cacheTimeout: '60',
      preferredEngines: ['numerology', 'biorhythm', 'tarot'],
    };
  }
}

/**
 * Validate preference profile data
 * @param profile UserProfile to validate
 * @returns validation result with errors
 */
export function validatePreferenceProfile(profile: UserProfile): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  
  // Validate name
  if (!profile.fullName || profile.fullName.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }
  
  // Validate birth date
  if (!profile.birthDate) {
    errors.push('Birth date is required');
  } else {
    const birthDate = new Date(profile.birthDate);
    if (isNaN(birthDate.getTime())) {
      errors.push('Valid birth date is required (YYYY-MM-DD format)');
    } else {
      const now = new Date();
      const age = now.getFullYear() - birthDate.getFullYear();
      if (age < 13 || age > 120) {
        errors.push('Birth date must represent age between 13 and 120');
      }
    }
  }
  
  // Validate birth time format (HH:MM)
  if (profile.birthTime && !/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(profile.birthTime)) {
    errors.push('Birth time must be in HH:MM format (24-hour)');
  }
  
  // Validate birth location
  if (!profile.birthLocation || profile.birthLocation.trim().length < 3) {
    errors.push('Birth location must be at least 3 characters long');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get profile source information
 * @returns object indicating profile data sources
 */
export function getProfileSources(): {
  name: 'preference' | 'admin';
  birthDate: 'preference' | 'admin';
  birthTime: 'preference' | 'admin';
  birthLocation: 'preference' | 'admin';
  settings: 'preference' | 'admin';
} {
  try {
    const preferences = getRaycastPreferences<ExtensionPreferences>();
    
    return {
      name: preferences.fullName ? 'preference' : 'admin',
      birthDate: preferences.birthDate ? 'preference' : 'admin',
      birthTime: preferences.birthTime ? 'preference' : 'admin',
      birthLocation: preferences.birthLocation ? 'preference' : 'admin',
      settings: (preferences.defaultAIModel || preferences.enableBackgroundRefresh !== undefined || preferences.cacheTimeout) ? 'preference' : 'admin',
    };
  } catch (error) {
    return {
      name: 'admin',
      birthDate: 'admin',
      birthTime: 'admin',
      birthLocation: 'admin',
      settings: 'admin',
    };
  }
}

/**
 * Get user settings from preferences with admin fallback
 * @returns settings object for API calls
 */
export function getPreferenceSettings(): {
  defaultAIModel: string;
  enableBackgroundRefresh: boolean;
  cacheTimeout: number;
  apiBaseUrl: string;
  preferredEngines: string[];
} {
  try {
    const preferences = getRaycastPreferences<ExtensionPreferences>();
    
    return {
      defaultAIModel: preferences.defaultAIModel || 'anthropic/claude-3-sonnet',
      enableBackgroundRefresh: preferences.enableBackgroundRefresh ?? true,
      cacheTimeout: parseInt(preferences.cacheTimeout || '60'),
      apiBaseUrl: preferences.apiBaseUrl || 'https://api.witnessos.space',
      preferredEngines: preferences.preferredEngines || ['numerology', 'biorhythm', 'tarot'],
    };
  } catch (error) {
    console.error('Error getting preference settings:', error);
    return {
      defaultAIModel: 'anthropic/claude-3-sonnet',
      enableBackgroundRefresh: true,
      cacheTimeout: 60,
      apiBaseUrl: 'https://api.witnessos.space',
      preferredEngines: ['numerology', 'biorhythm', 'tarot'],
    };
  }
}