/**
 * Profile persistence test utility
 * Quick test to verify profile loading and saving works correctly
 */

import { LocalStorage } from "@raycast/api";
import { UserProfile } from "../types";

/**
 * Test profile persistence
 */
export async function testProfilePersistence(): Promise<boolean> {
  try {
    // Test data
    const testProfile: UserProfile = {
      fullName: "Test User",
      birthDate: "1990-01-01",
      birthTime: "12:00",
      birthLocation: "Test City",
      profileSource: "test",
      lastUpdated: new Date().toISOString(),
      isVerified: false,
    };

    // Save test profile
    await LocalStorage.setItem("witnessos_user_profile_test", JSON.stringify(testProfile));

    // Load test profile
    const storedProfile = await LocalStorage.getItem("witnessos_user_profile_test");
    
    if (!storedProfile || typeof storedProfile !== "string") {
      return false;
    }

    const loadedProfile = JSON.parse(storedProfile) as UserProfile;
    
    // Verify data matches
    const isValid = 
      loadedProfile.fullName === testProfile.fullName &&
      loadedProfile.birthDate === testProfile.birthDate &&
      loadedProfile.birthTime === testProfile.birthTime &&
      loadedProfile.birthLocation === testProfile.birthLocation;

    // Clean up test data
    await LocalStorage.removeItem("witnessos_user_profile_test");

    return isValid;
  } catch (error) {
    console.error("Profile persistence test failed:", error);
    return false;
  }
}

/**
 * Get current stored profile for debugging
 */
export async function getCurrentStoredProfile(): Promise<UserProfile | null> {
  try {
    const storedProfile = await LocalStorage.getItem("witnessos_user_profile");
    
    if (storedProfile && typeof storedProfile === "string") {
      return JSON.parse(storedProfile) as UserProfile;
    }
    
    return null;
  } catch (error) {
    console.error("Failed to get current stored profile:", error);
    return null;
  }
}

/**
 * Clear stored profile (for debugging)
 */
export async function clearStoredProfile(): Promise<void> {
  try {
    await LocalStorage.removeItem("witnessos_user_profile");
  } catch (error) {
    console.error("Failed to clear stored profile:", error);
  }
}
