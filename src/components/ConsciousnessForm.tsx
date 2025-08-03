// WitnessOS Raycast Extension - Enhanced Consciousness Form Component
// Advanced form for AI model selection, spiritual engine configuration, and consciousness inquiry

import React, { useState, useEffect } from "react";
import { Form, ActionPanel, Action, showToast, Toast, getPreferenceValues } from "@raycast/api";
import { ConsciousnessFormValues, UserProfile, CONSCIOUSNESS_ENGINES } from "../types";
// Admin profile system removed - using API token authentication only

// Enhanced form values with comprehensive spiritual inquiry options
interface EnhancedConsciousnessFormValues extends ConsciousnessFormValues {
  // Spiritual Inquiry Details
  inquiryType: "general" | "specific" | "relationship" | "career" | "health" | "spiritual";
  timeframe: "immediate" | "weekly" | "monthly" | "yearly" | "lifetime";
  urgency: "low" | "medium" | "high" | "critical";

  // Engine Configuration
  includeTransits?: boolean;
  includePredictive?: boolean;
  includeRemedies?: boolean;

  // User Context
  currentLifePhase?: "student" | "career" | "family" | "midlife" | "retirement" | "spiritual";
  majorConcerns?: string[];

  // Advanced Options
  useVedicSystem?: boolean;
  includeNumerology?: boolean;
  includeTarot?: boolean;
  includeHumanDesign?: boolean;
}

interface ConsciousnessFormProps {
  onSubmit: (values: EnhancedConsciousnessFormValues) => void;
  isLoading?: boolean;
  initialValues?: Partial<EnhancedConsciousnessFormValues>;
  userProfile?: UserProfile;
}

// Configuration constants
const AI_MODELS = [
  { id: "anthropic/claude-3-sonnet", name: "Claude 3 Sonnet", icon: "🤖", provider: "Anthropic", capabilities: ["reasoning", "analysis"], description: "Advanced reasoning and analytical capabilities" },
  { id: "openai/gpt-4", name: "GPT-4", icon: "🧠", provider: "OpenAI", capabilities: ["creativity", "synthesis"], description: "Creative synthesis and comprehensive understanding" },
  { id: "meta-llama/llama-2-70b", name: "Llama 2 70B", icon: "🦙", provider: "Meta", capabilities: ["open-source", "balanced"], description: "Open-source model with balanced performance" },
  { id: "google/gemini-pro", name: "Gemini Pro", icon: "💎", provider: "Google", capabilities: ["multimodal", "analysis"], description: "Multimodal analysis and comprehensive insights" },
];

const FOCUS_AREAS = [
  { id: "general", name: "General Guidance", icon: "🌟" },
  { id: "career", name: "Career & Purpose", icon: "💼" },
  { id: "relationships", name: "Relationships", icon: "❤️" },
  { id: "spiritual", name: "Spiritual Growth", icon: "🧘" },
  { id: "health", name: "Health & Wellness", icon: "🌿" },
  { id: "creativity", name: "Creativity & Expression", icon: "🎨" },
  { id: "finances", name: "Finances & Prosperity", icon: "💰" },
  { id: "family", name: "Family & Home", icon: "🏠" },
];

const CREATIVITY_LEVELS = [
  { value: "0.5", name: "Focused (0.5)", icon: "🎯" },
  { value: "1.0", name: "Balanced (1.0)", icon: "⚖️" },
  { value: "1.5", name: "Creative (1.5)", icon: "✨" },
  { value: "2.0", name: "Mystical (2.0)", icon: "🔮" },
];

const FORECAST_TYPES = [
  { id: "daily", name: "Daily Guidance", icon: "☀️" },
  { id: "weekly", name: "Weekly Overview", icon: "📅" },
  { id: "monthly", name: "Monthly Forecast", icon: "🌙" },
  { id: "yearly", name: "Annual Reading", icon: "🎊" },
  { id: "transit", name: "Transit Analysis", icon: "🌌" },
  { id: "compatibility", name: "Relationship Compatibility", icon: "💕" },
];

/**
 * Enhanced consciousness form with comprehensive spiritual inquiry options
 */
export function ConsciousnessForm({
  onSubmit,
  isLoading = false,
  initialValues = {},
  userProfile
}: ConsciousnessFormProps) {
  const [formValues, setFormValues] = useState<Partial<EnhancedConsciousnessFormValues>>(initialValues);
  const [isAdminMode, setIsAdminMode] = useState(false);

  // Check if user is admin and load enhanced options
  useEffect(() => {
    if (userProfile) {
      setIsAdminMode(true);
      // Pre-populate with admin-specific defaults
      setFormValues(prev => ({
        ...prev,
        useVedicSystem: true,
        includeNumerology: true,
        includeTarot: true,
        includeHumanDesign: true,
        includeTransits: true,
        includePredictive: true,
        includeRemedies: true,
      }));
    }
  }, [userProfile]);

  /**
   * Handle form submission with enhanced validation
   */
  const handleSubmit = async (values: EnhancedConsciousnessFormValues) => {
    // Validate required fields
    if (!values.intention || values.intention.trim().length < 10) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Invalid Intention",
        message: "Please provide a detailed spiritual intention (at least 10 characters)",
      });
      return;
    }

    if (!values.engines || values.engines.length === 0) {
      await showToast({
        style: Toast.Style.Failure,
        title: "No Engines Selected",
        message: "Please select at least one consciousness engine for your reading",
      });
      return;
    }

    // Enhanced validation for admin mode
    if (isAdminMode && userProfile) {
      await showToast({
        style: Toast.Style.Animated,
        title: "👑 Admin Mode: Activating Ishiki no Ōja...",
        message: `Channeling ${userProfile.fullName}'s consciousness energy through ${values.engines.length} engines`,
      });
    } else {
      await showToast({
        style: Toast.Style.Animated,
        title: "Activating Ishiki no Ōja...",
        message: "Channeling consciousness energy through selected engines",
      });
    }

    onSubmit(values);
  };

  /**
   * Update form values state
   */
  const updateFormValue = (key: keyof EnhancedConsciousnessFormValues, value: any) => {
    setFormValues(prev => ({ ...prev, [key]: value }));
  };

  /**
   * Load admin profile defaults
   */
  const loadAdminDefaults = async () => {
    if (!userProfile) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Admin Access Required",
        message: "Please load admin profile first",
      });
      return;
    }

    const adminDefaults: Partial<EnhancedConsciousnessFormValues> = {
      inquiryType: "general",
      timeframe: "monthly",
      urgency: "medium",
      focusArea: "spiritual",
      engines: ["numerology", "human_design", "biorhythm", "vedic_astrology", "tarot"],
      aiModel: "anthropic/claude-3-sonnet",
      creativity: "1.5",
      useVedicSystem: true,
      includeNumerology: true,
      includeTarot: true,
      includeHumanDesign: true,
      includeTransits: true,
      includePredictive: true,
      includeRemedies: true,
      currentLifePhase: "spiritual",
      majorConcerns: ["spiritual_growth", "life_purpose", "consciousness_expansion"],
    };

    setFormValues(prev => ({ ...prev, ...adminDefaults }));

    await showToast({
      style: Toast.Style.Success,
      title: "Admin Defaults Loaded",
      message: "Enhanced spiritual inquiry options activated",
    });
  };

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title={isAdminMode ? "👑 Activate Enhanced Mode: Ishiki no Ōja" : "Activate Ishiki no Ōja (意識の王者)"}
            onSubmit={handleSubmit}
            icon="👑"
          />
          {isAdminMode && (
            <Action
              title="Load Admin Defaults"
              onAction={loadAdminDefaults}
              icon="⚡"
              shortcut={{ modifiers: ["cmd"], key: "d" }}
            />
          )}
          <Action
            title="Clear Form"
            onAction={() => setFormValues({})}
            icon="🗑️"
            shortcut={{ modifiers: ["cmd"], key: "r" }}
          />
        </ActionPanel>
      }
    >
      {/* Admin Mode Indicator */}
      {isAdminMode && userProfile && (
        <Form.Description
          title="👑 Admin Mode: Enhanced Consciousness Analysis"
          text={`Active Profile: ${userProfile.fullName} | Advanced spiritual calculations enabled with complete Vedic astrology and Human Design integration.`}
        />
      )}

      {/* Spiritual Inquiry Type */}
      <Form.Dropdown
        id="inquiryType"
        title="Spiritual Inquiry Type"
        info="What type of spiritual guidance are you seeking?"
        value={formValues.inquiryType || "general"}
        onChange={(value) => updateFormValue("inquiryType", value)}
      >
        <Form.Dropdown.Item value="general" title="General Guidance" icon="🌟" />
        <Form.Dropdown.Item value="specific" title="Specific Question" icon="🎯" />
        <Form.Dropdown.Item value="relationship" title="Relationship Guidance" icon="❤️" />
        <Form.Dropdown.Item value="career" title="Career & Purpose" icon="💼" />
        <Form.Dropdown.Item value="health" title="Health & Wellness" icon="🌿" />
        <Form.Dropdown.Item value="spiritual" title="Spiritual Growth" icon="🧘" />
      </Form.Dropdown>

      {/* Timeframe */}
      <Form.Dropdown
        id="timeframe"
        title="Guidance Timeframe"
        info="What time period should the guidance focus on?"
        value={formValues.timeframe || "monthly"}
        onChange={(value) => updateFormValue("timeframe", value)}
      >
        <Form.Dropdown.Item value="immediate" title="Immediate (Now)" icon="⚡" />
        <Form.Dropdown.Item value="weekly" title="This Week" icon="📅" />
        <Form.Dropdown.Item value="monthly" title="This Month" icon="🌙" />
        <Form.Dropdown.Item value="yearly" title="This Year" icon="🎊" />
        <Form.Dropdown.Item value="lifetime" title="Life Path" icon="🌌" />
      </Form.Dropdown>

      <Form.Separator />
      {/* Forecast Type Selection */}
      <Form.Dropdown
        id="forecastType"
        title="Forecast Type"
        info="Choose the type of consciousness reading you want to receive"
        value={formValues.forecastType || "daily"}
        onChange={(value) => updateFormValue("forecastType", value)}
      >
        {FORECAST_TYPES.map((type) => (
          <Form.Dropdown.Item
            key={type.id}
            value={type.id}
            title={type.name}
            icon={type.icon}
          />
        ))}
      </Form.Dropdown>

      {/* Urgency Level */}
      <Form.Dropdown
        id="urgency"
        title="Urgency Level"
        info="How urgent is your need for this spiritual guidance?"
        value={formValues.urgency || "medium"}
        onChange={(value) => updateFormValue("urgency", value)}
      >
        <Form.Dropdown.Item value="low" title="Low - General Inquiry" icon="🟢" />
        <Form.Dropdown.Item value="medium" title="Medium - Important Decision" icon="🟡" />
        <Form.Dropdown.Item value="high" title="High - Urgent Guidance Needed" icon="🟠" />
        <Form.Dropdown.Item value="critical" title="Critical - Life-Changing Situation" icon="🔴" />
      </Form.Dropdown>

      <Form.Separator />

      {/* Spiritual Intention */}
      <Form.TextArea
        id="intention"
        title="Spiritual Intention"
        placeholder="What guidance does your soul seek from the consciousness realm? Describe your current situation, challenges, or specific questions..."
        info="Provide detailed context to help the AI generate personalized and relevant insights"
        value={formValues.intention}
        onChange={(value) => updateFormValue("intention", value)}
      />

      {/* Focus Area */}
      <Form.Dropdown
        id="focusArea"
        title="Focus Area"
        info="What aspect of life would you like guidance on?"
        value={formValues.focusArea || "general"}
        onChange={(value) => updateFormValue("focusArea", value)}
      >
        {FOCUS_AREAS.map((area) => (
          <Form.Dropdown.Item
            key={area.id}
            value={area.id}
            title={area.name}
            icon={area.icon}
          />
        ))}
      </Form.Dropdown>

      <Form.Separator />

      {/* Consciousness Engine Selection */}
      <Form.TagPicker
        id="engines"
        title="Consciousness Engines"
        info="Select spiritual engines to activate for your reading"
        value={formValues.engines || ["numerology", "biorhythm", "tarot"]}
        onChange={(value) => updateFormValue("engines", value)}
      >
        {Object.values(CONSCIOUSNESS_ENGINES).map((engine) => (
          <Form.TagPicker.Item
            key={engine.id}
            value={engine.id}
            title={`${engine.japaneseName} (${engine.kanji}) - ${engine.translation}`}
            icon={engine.icon}
          />
        ))}
      </Form.TagPicker>

      {/* Current Life Phase */}
      <Form.Dropdown
        id="currentLifePhase"
        title="Current Life Phase"
        info="What phase of life are you currently in?"
        value={formValues.currentLifePhase || ""}
        onChange={(value) => updateFormValue("currentLifePhase", value)}
      >
        <Form.Dropdown.Item value="" title="Select Life Phase" icon="❓" />
        <Form.Dropdown.Item value="student" title="Student - Learning & Growth" icon="📚" />
        <Form.Dropdown.Item value="career" title="Career - Professional Development" icon="💼" />
        <Form.Dropdown.Item value="family" title="Family - Relationships & Home" icon="🏠" />
        <Form.Dropdown.Item value="midlife" title="Midlife - Transition & Reflection" icon="🌅" />
        <Form.Dropdown.Item value="retirement" title="Retirement - Wisdom & Legacy" icon="🌄" />
        <Form.Dropdown.Item value="spiritual" title="Spiritual - Consciousness Expansion" icon="🧘" />
      </Form.Dropdown>

      {/* Major Concerns */}
      <Form.TagPicker
        id="majorConcerns"
        title="Major Life Concerns"
        info="What are your primary areas of concern or focus?"
        value={formValues.majorConcerns || []}
        onChange={(value) => updateFormValue("majorConcerns", value)}
      >
        <Form.TagPicker.Item value="spiritual_growth" title="Spiritual Growth" icon="🧘" />
        <Form.TagPicker.Item value="life_purpose" title="Life Purpose" icon="🎯" />
        <Form.TagPicker.Item value="relationships" title="Relationships" icon="❤️" />
        <Form.TagPicker.Item value="career_success" title="Career Success" icon="💼" />
        <Form.TagPicker.Item value="health_wellness" title="Health & Wellness" icon="🌿" />
        <Form.TagPicker.Item value="financial_security" title="Financial Security" icon="💰" />
        <Form.TagPicker.Item value="family_harmony" title="Family Harmony" icon="🏠" />
        <Form.TagPicker.Item value="creative_expression" title="Creative Expression" icon="🎨" />
        <Form.TagPicker.Item value="consciousness_expansion" title="Consciousness Expansion" icon="🌌" />
      </Form.TagPicker>

      <Form.Separator />

      {/* AI Model Selection */}
      <Form.Dropdown
        id="aiModel"
        title="AI Consciousness Model"
        info="Choose the AI model for synthesis and interpretation"
        value={formValues.aiModel || "anthropic/claude-3-sonnet"}
        onChange={(value) => updateFormValue("aiModel", value)}
      >
        <Form.Dropdown.Section title="Soul Reaper Models">
          {AI_MODELS.map((model) => (
            <Form.Dropdown.Item
              key={model.id}
              value={model.id}
              title={model.name}
              icon={model.icon}
              keywords={[model.provider, ...model.capabilities]}
            />
          ))}
        </Form.Dropdown.Section>
      </Form.Dropdown>

      {/* Creativity Level */}
      <Form.Dropdown
        id="creativity"
        title="Spiritual Creativity Level"
        info="Higher creativity for open-ended guidance, lower for specific answers"
        value={formValues.creativity || "1.5"}
        onChange={(value) => updateFormValue("creativity", value)}
      >
        {CREATIVITY_LEVELS.map((level) => (
          <Form.Dropdown.Item
            key={level.value}
            value={level.value}
            title={level.name}
            icon={level.icon}
          />
        ))}
      </Form.Dropdown>

      <Form.Separator />

      {/* Advanced Configuration (Admin Mode) */}
      {isAdminMode && (
        <>
          <Form.Description
            title="👑 Advanced Spiritual Configuration"
            text="Enhanced options available for comprehensive consciousness analysis using complete astrological and spiritual data."
          />

          <Form.Checkbox
            id="useVedicSystem"
            title="Use Vedic Astrology System"
            label="Include Jyotish calculations with Lahiri Ayanamsha"
            value={formValues.useVedicSystem || false}
            onChange={(value) => updateFormValue("useVedicSystem", value)}
          />

          <Form.Checkbox
            id="includeTransits"
            title="Include Current Transits"
            label="Analyze current planetary transits and their effects"
            value={formValues.includeTransits || false}
            onChange={(value) => updateFormValue("includeTransits", value)}
          />

          <Form.Checkbox
            id="includePredictive"
            title="Include Predictive Analysis"
            label="Generate future predictions based on planetary periods"
            value={formValues.includePredictive || false}
            onChange={(value) => updateFormValue("includePredictive", value)}
          />

          <Form.Checkbox
            id="includeRemedies"
            title="Include Spiritual Remedies"
            label="Provide gemstone, mantra, and ritual recommendations"
            value={formValues.includeRemedies || false}
            onChange={(value) => updateFormValue("includeRemedies", value)}
          />

          <Form.Checkbox
            id="includeHumanDesign"
            title="Include Human Design Analysis"
            label="Integrate Human Design chart interpretation"
            value={formValues.includeHumanDesign || false}
            onChange={(value) => updateFormValue("includeHumanDesign", value)}
          />

          <Form.Separator />
        </>
      )}

      {/* Advanced Options */}
      <Form.Description
        title={isAdminMode ? "👑 Enhanced Consciousness Synthesis" : "Advanced Synthesis Mode"}
        text={isAdminMode
          ? "This will activate the full power of your selected consciousness engines with advanced AI synthesis, complete astrological calculations, and comprehensive spiritual guidance. The Consciousness Sovereign (Ishiki no Ōja) will analyze and synthesize insights from all selected engines using your complete spiritual profile."
          : "This will activate the full power of your selected consciousness engines with AI synthesis for comprehensive spiritual guidance. The Consciousness Sovereign (Ishiki no Ōja) will analyze and synthesize insights from all selected engines."
        }
      />

      {/* Model Information */}
      {formValues.aiModel && (
        <Form.Description
          title="Selected AI Model"
          text={AI_MODELS.find(m => m.id === formValues.aiModel)?.description || ""}
        />
      )}

      {/* Privacy Notice */}
      <Form.Description
        title="Privacy & Spiritual Ethics"
        text="Your personal information and spiritual readings are processed securely and never stored permanently by the AI models. All consciousness data is handled with respect for your spiritual privacy."
      />
    </Form>
  );
}

/**
 * Quick consciousness form for simple readings
 */
export function QuickConsciousnessForm({ 
  onSubmit, 
  isLoading = false 
}: { 
  onSubmit: (values: Partial<ConsciousnessFormValues>) => void;
  isLoading?: boolean;
}) {
  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Quick Reading"
            onSubmit={onSubmit}
            icon="⚡"
          />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="intention"
        title="Quick Question"
        placeholder="What spiritual guidance do you need right now?"
        info="Ask a quick question for immediate consciousness insights"
      />

      <Form.TagPicker
        id="engines"
        title="Select Engines"
        defaultValue={["numerology", "tarot"]}
      >
        <Form.TagPicker.Item value="numerology" title="Kazuhana (数花)" icon="🌸" />
        <Form.TagPicker.Item value="tarot" title="Mirai no Kagami (未来の鏡)" icon="🔮" />
        <Form.TagPicker.Item value="biorhythm" title="Seimei no Nami (生命の波)" icon="〰️" />
        <Form.TagPicker.Item value="iching" title="Kodai no Koe (古代の声)" icon="☯️" />
      </Form.TagPicker>
    </Form>
  );
}

export default ConsciousnessForm;
