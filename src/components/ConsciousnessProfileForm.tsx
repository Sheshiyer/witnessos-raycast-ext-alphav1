/**
 * Consciousness Profile Setup Form
 * Auto-populated with Shesh's data for alpha version
 */

import { Form, ActionPanel, Action, showToast, Toast, Icon } from "@raycast/api";
import { useState, useEffect } from "react";
import { alphaAPI } from "../api/alpha-client";

interface FormValues {
  fullName: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  selectedEngines: string[];
  aiModel: string;
  creativity: string;
  intention: string;
}

interface ConsciousnessProfileFormProps {
  onSubmit: (values: FormValues) => void;
  onCancel?: () => void;
  isLoading?: boolean;
}

export function ConsciousnessProfileForm({ 
  onSubmit, 
  onCancel, 
  isLoading = false 
}: ConsciousnessProfileFormProps) {
  const [formValues, setFormValues] = useState<FormValues>({
    fullName: "",
    birthDate: "",
    birthTime: "",
    birthLocation: "",
    selectedEngines: ["numerology", "biorhythm", "human_design"],
    aiModel: "anthropic/claude-3-sonnet",
    creativity: "1.5",
    intention: ""
  });

  const [profileLoaded, setProfileLoaded] = useState(false);

  useEffect(() => {
    // Load user profile from API client
    const loadProfile = async () => {
      try {
        const profile = await alphaAPI.getUserProfile();
        setFormValues(prev => ({
          ...prev,
          fullName: profile.fullName,
          birthDate: profile.birthDate,
          birthTime: profile.birthTime,
          birthLocation: profile.birthLocation,
        }));
        setProfileLoaded(true);

        await showToast({
          style: Toast.Style.Success,
          title: "Profile Loaded",
          message: "Your consciousness profile has been auto-populated"
        });
      } catch (error) {
        await showToast({
          style: Toast.Style.Failure,
          title: "Profile Load Failed",
          message: "Using default values"
        });
        setProfileLoaded(true);
      }
    };

    loadProfile();
  }, []);

  const handleSubmit = async (values: FormValues) => {
    await showToast({
      style: Toast.Style.Animated,
      title: "Activating Consciousness Engines...",
      message: "Channeling spiritual energy"
    });

    onSubmit(values);
  };

  const handleEngineToggle = (engineId: string, isSelected: boolean) => {
    setFormValues(prev => ({
      ...prev,
      selectedEngines: isSelected 
        ? [...prev.selectedEngines, engineId]
        : prev.selectedEngines.filter(id => id !== engineId)
    }));
  };

  return (
    <Form
      isLoading={isLoading || !profileLoaded}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Activate Consciousness Dashboard"
            onSubmit={handleSubmit}
            icon="👑"
          />
          {onCancel && (
            <Action
              title="Cancel"
              onAction={onCancel}
              icon={Icon.XMarkCircle}
              shortcut={{ modifiers: ["cmd"], key: "escape" }}
            />
          )}
          <Action
            title="Test API Connection"
            onAction={async () => {
              try {
                await alphaAPI.healthCheck();
                await showToast({
                  style: Toast.Style.Success,
                  title: "API Connected",
                  message: "WitnessOS backend is responding"
                });
              } catch (error) {
                await showToast({
                  style: Toast.Style.Failure,
                  title: "API Connection Failed",
                  message: "Check your internet connection"
                });
              }
            }}
            icon="🔗"
            shortcut={{ modifiers: ["cmd"], key: "t" }}
          />
        </ActionPanel>
      }
    >
      <Form.Description
        title="🌟 WitnessOS Alpha Dashboard"
        text="Welcome to your personal consciousness exploration platform. Your profile has been pre-configured for immediate access to spiritual insights."
      />

      <Form.Separator />

      <Form.TextField
        id="fullName"
        title="Full Name"
        value={formValues.fullName}
        onChange={(value) => setFormValues(prev => ({ ...prev, fullName: value }))}
        info="Your complete name for numerological calculations"
      />

      <Form.TextField
        id="birthDate"
        title="Birth Date"
        value={formValues.birthDate}
        onChange={(value) => setFormValues(prev => ({ ...prev, birthDate: value }))}
        info="Format: YYYY-MM-DD (used for all astrological calculations)"
      />

      <Form.TextField
        id="birthTime"
        title="Birth Time"
        value={formValues.birthTime}
        onChange={(value) => setFormValues(prev => ({ ...prev, birthTime: value }))}
        info="Format: HH:MM (essential for Human Design accuracy)"
      />

      <Form.TextField
        id="birthLocation"
        title="Birth Location"
        value={formValues.birthLocation}
        onChange={(value) => setFormValues(prev => ({ ...prev, birthLocation: value }))}
        info="City, State/Province, Country (for precise astrological coordinates)"
      />

      <Form.Separator />

      <Form.TagPicker
        id="selectedEngines"
        title="Consciousness Engines"
        value={formValues.selectedEngines}
        onChange={(engines) => setFormValues(prev => ({ ...prev, selectedEngines: engines }))}
        info="Select which spiritual engines to activate for your reading"
      >
        <Form.TagPicker.Item
          value="numerology"
          title="Kazuhana (数花) - Numerology"
          icon="🌸"
        />
        <Form.TagPicker.Item
          value="human_design"
          title="Tamashii no Sekkei (魂の設計) - Human Design"
          icon="🎯"
        />
        <Form.TagPicker.Item
          value="biorhythm"
          title="Seimei no Nami (生命の波) - Biorhythm"
          icon="〰️"
        />
        <Form.TagPicker.Item
          value="tarot"
          title="Mirai no Kagami (未来の鏡) - Tarot"
          icon="🔮"
        />
        <Form.TagPicker.Item
          value="iching"
          title="Kodai no Koe (古代の声) - I-Ching"
          icon="☯️"
        />
      </Form.TagPicker>

      <Form.Dropdown
        id="aiModel"
        title="AI Consciousness Model"
        value={formValues.aiModel}
        onChange={(model) => setFormValues(prev => ({ ...prev, aiModel: model }))}
        info="Choose the AI model for synthesis and interpretation"
      >
        <Form.Dropdown.Item
          value="anthropic/claude-3-sonnet"
          title="Claude 3 Sonnet (Recommended)"
          icon="⚔️"
        />
        <Form.Dropdown.Item
          value="openai/gpt-4"
          title="GPT-4"
          icon="🌟"
        />
        <Form.Dropdown.Item
          value="meta-llama/llama-2-70b"
          title="Llama 2 70B"
          icon="🦙"
        />
      </Form.Dropdown>

      <Form.Dropdown
        id="creativity"
        title="Spiritual Creativity Level"
        value={formValues.creativity}
        onChange={(creativity) => setFormValues(prev => ({ ...prev, creativity }))}
        info="Higher creativity for mystical insights, lower for focused guidance"
      >
        <Form.Dropdown.Item value="0.5" title="Focused (0.5)" icon="🎯" />
        <Form.Dropdown.Item value="1.0" title="Balanced (1.0)" icon="⚖️" />
        <Form.Dropdown.Item value="1.5" title="Creative (1.5)" icon="🎨" />
        <Form.Dropdown.Item value="2.0" title="Mystical (2.0)" icon="🔮" />
      </Form.Dropdown>

      <Form.Separator />

      <Form.TextArea
        id="intention"
        title="Spiritual Intention (Optional)"
        value={formValues.intention}
        onChange={(intention) => setFormValues(prev => ({ ...prev, intention }))}
        placeholder="What guidance does your soul seek today? Describe your current focus, challenges, or questions..."
        info="Provide context to personalize your consciousness reading"
      />

      <Form.Description
        title="🚀 Ready to Explore"
        text="Your consciousness engines are configured and ready. Click 'Activate' to begin your spiritual journey through the WitnessOS platform."
      />
    </Form>
  );
}
