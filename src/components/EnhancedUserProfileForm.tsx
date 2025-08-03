// WitnessOS Raycast Extension - Enhanced User Profile Form
// Comprehensive form for user profile setup with spiritual data collection

import React, { useState, useEffect } from "react";
import { Form, ActionPanel, Action, showToast, Toast, useNavigation } from "@raycast/api";
import { UserProfile } from "../types";
// Admin profile system removed - using API token authentication only

interface EnhancedUserProfileFormProps {
  onSubmit: (profile: UserProfile) => void;
  initialProfile?: Partial<UserProfile>;
  isLoading?: boolean;
}

/**
 * Enhanced user profile form with comprehensive spiritual data collection
 */
export function EnhancedUserProfileForm({ 
  onSubmit, 
  initialProfile = {}, 
  isLoading = false
}: EnhancedUserProfileFormProps) {
  const [profile, setProfile] = useState<Partial<UserProfile>>(initialProfile);

  const { pop } = useNavigation();

  /**
   * Demo profile functionality removed - using API token authentication only
   */

  /**
   * Handle form submission with validation
   */
  const handleSubmit = async (values: UserProfile) => {
    // Validate required fields
    if (!values.fullName || values.fullName.trim().length < 2) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Invalid Name",
        message: "Please provide your full name (at least 2 characters)",
      });
      return;
    }

    if (!values.birthDate) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Birth Date Required",
        message: "Please provide your birth date for accurate calculations",
      });
      return;
    }

    if (!values.birthTime) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Birth Time Required",
        message: "Birth time is essential for precise spiritual calculations",
      });
      return;
    }

    if (!values.birthLocation) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Birth Location Required",
        message: "Birth location is needed for geographic calculations",
      });
      return;
    }

    // Add metadata
    const completeProfile: UserProfile = {
      ...values,
      profileSource: "manual",
      lastUpdated: new Date().toISOString(),
      isVerified: false,
    };

    await showToast({
      style: Toast.Style.Success,
      title: "Profile Saved!",
      message: "Your consciousness profile is ready for spiritual calculations",
    });

    onSubmit(completeProfile);
  };

  /**
   * Update profile field
   */
  const updateProfile = (key: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [key]: value }));
  };

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Save Consciousness Profile"
            onSubmit={handleSubmit}
            icon="💾"
          />
          {/* Demo profile functionality removed - using API key authentication */}
          <Action
            title="Clear Form"
            onAction={() => {
              setProfile({});
            }}
            icon="🗑️"
            shortcut={{ modifiers: ["cmd"], key: "r" }}
          />
        </ActionPanel>
      }
    >
      {/* Demo mode removed - using API token authentication only */}

      {/* Basic Information Section */}
      <Form.TextField
        id="fullName"
        title="Full Name"
        placeholder="Enter your complete name as per birth certificate"
        info="Your full name is used for numerological calculations and spiritual analysis"
        value={profile.fullName || ""}
        onChange={(value) => updateProfile("fullName", value)}
      />

      <Form.DatePicker
        id="birthDate"
        title="Birth Date"
        info="Exact birth date is crucial for all spiritual calculations"
        value={profile.birthDate ? new Date(profile.birthDate) : undefined}
        onChange={(date) => updateProfile("birthDate", date?.toISOString().split('T')[0])}
      />

      <Form.TextField
        id="birthTime"
        title="Birth Time"
        placeholder="HH:MM (24-hour format, e.g., 13:31)"
        info="Precise birth time is essential for accurate astrological calculations"
        value={profile.birthTime || ""}
        onChange={(value) => updateProfile("birthTime", value)}
      />

      <Form.TextField
        id="birthLocation"
        title="Birth Location"
        placeholder="City, State/Province, Country"
        info="Birth location determines geographic coordinates for calculations"
        value={profile.birthLocation || ""}
        onChange={(value) => updateProfile("birthLocation", value)}
      />

      <Form.Separator />

      {/* Geographic Details Section */}
      <Form.Description
        title="🌍 Geographic Coordinates"
        text="These coordinates are automatically calculated from your birth location for precise astrological computations."
      />

      <Form.TextField
        id="latitude"
        title="Latitude"
        placeholder="e.g., 12.9716 (decimal degrees)"
        info="Geographic latitude of birth location"
        value={profile.latitude?.toString() || ""}
        onChange={(value) => updateProfile("latitude", parseFloat(value) || undefined)}
      />

      <Form.TextField
        id="longitude"
        title="Longitude"
        placeholder="e.g., 77.5946 (decimal degrees)"
        info="Geographic longitude of birth location"
        value={profile.longitude?.toString() || ""}
        onChange={(value) => updateProfile("longitude", parseFloat(value) || undefined)}
      />

      <Form.TextField
        id="timezone"
        title="Timezone"
        placeholder="e.g., +05:30"
        info="Timezone offset from UTC at birth location"
        value={profile.timezone || ""}
        onChange={(value) => updateProfile("timezone", value)}
      />

      <Form.Separator />

      {/* Personal Details Section */}
      <Form.Dropdown
        id="gender"
        title="Gender"
        info="Gender information for personalized spiritual guidance"
        value={profile.gender || ""}
        onChange={(value) => updateProfile("gender", value)}
      >
        <Form.Dropdown.Item value="" title="Select Gender" icon="❓" />
        <Form.Dropdown.Item value="male" title="Male" icon="👨" />
        <Form.Dropdown.Item value="female" title="Female" icon="👩" />
        <Form.Dropdown.Item value="other" title="Other" icon="🧑" />
      </Form.Dropdown>

      <Form.TextField
        id="email"
        title="Email (Optional)"
        placeholder="your.email@example.com"
        info="Email for profile backup and spiritual insights delivery"
        value={profile.email || ""}
        onChange={(value) => updateProfile("email", value)}
      />

      <Form.Separator />

      {/* Spiritual Preferences Section */}
      <Form.Description
        title="🧘 Spiritual Preferences"
        text="These preferences help customize your consciousness readings and spiritual guidance."
      />

      <Form.Dropdown
        id="preferredLanguage"
        title="Preferred Language"
        info="Language for spiritual terms and guidance"
        value={profile.preferredLanguage || "english"}
        onChange={(value) => updateProfile("preferredLanguage", value)}
      >
        <Form.Dropdown.Item value="english" title="English" icon="🇺🇸" />
        <Form.Dropdown.Item value="hindi" title="Hindi" icon="🇮🇳" />
        <Form.Dropdown.Item value="sanskrit" title="Sanskrit" icon="🕉️" />
      </Form.Dropdown>

      <Form.Dropdown
        id="spiritualTradition"
        title="Spiritual Tradition"
        info="Primary spiritual system for calculations and interpretations"
        value={profile.spiritualTradition || "mixed"}
        onChange={(value) => updateProfile("spiritualTradition", value)}
      >
        <Form.Dropdown.Item value="vedic" title="Vedic (Jyotish)" icon="🕉️" />
        <Form.Dropdown.Item value="western" title="Western Astrology" icon="⭐" />
        <Form.Dropdown.Item value="chinese" title="Chinese (I-Ching, etc.)" icon="☯️" />
        <Form.Dropdown.Item value="mixed" title="Mixed Traditions" icon="🌟" />
      </Form.Dropdown>

      <Form.Separator />

      {/* Vedic Astrology Section */}
      <Form.Description
        title="🕉️ Vedic Astrology Details"
        text="Advanced Vedic astrology parameters for precise Jyotish calculations."
      />

      <Form.Dropdown
        id="ayanamsha"
        title="Ayanamsha System"
        info="Ayanamsha system for Vedic calculations"
        value={profile.ayanamsha || "Lahiri"}
        onChange={(value) => updateProfile("ayanamsha", value)}
      >
        <Form.Dropdown.Item value="Lahiri" title="Lahiri (Most Common)" icon="🌟" />
        <Form.Dropdown.Item value="Raman" title="Raman" icon="📊" />
        <Form.Dropdown.Item value="Krishnamurti" title="Krishnamurti (KP)" icon="🎯" />
        <Form.Dropdown.Item value="Yukteshwar" title="Yukteshwar" icon="🧘" />
      </Form.Dropdown>

      {/* Advanced spiritual fields - always available */}
      <Form.TextField
        id="ascendantSign"
        title="Ascendant Sign (Optional)"
        placeholder="e.g., Scorpio"
        info="Rising sign from Vedic chart"
        value={profile.ascendantSign || ""}
        onChange={(value) => updateProfile("ascendantSign", value)}
      />

      <Form.TextField
        id="moonSign"
        title="Moon Sign (Optional)"
        placeholder="e.g., Virgo"
        info="Moon sign from Vedic chart"
        value={profile.moonSign || ""}
        onChange={(value) => updateProfile("moonSign", value)}
      />

      <Form.TextField
        id="nakshatra"
        title="Birth Nakshatra (Optional)"
        placeholder="e.g., Uttra Phalguni"
        info="Birth star/constellation"
        value={profile.nakshatra || ""}
        onChange={(value) => updateProfile("nakshatra", value)}
      />

      <Form.Separator />

      {/* Privacy & Data Section */}
      <Form.Description
        title="🔒 Privacy & Spiritual Ethics"
        text="Your personal spiritual data is processed securely and used only for consciousness calculations. All information is handled with respect for your spiritual privacy and never shared without consent."
      />

      {/* Profile Source Indicator */}
      <Form.Description
        title="📊 Profile Information"
        text={`Profile Source: Manual Entry | Last Updated: ${new Date().toLocaleDateString()}`}
      />
    </Form>
  );
}

export default EnhancedUserProfileForm;
