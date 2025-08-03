import React, { useState, useCallback, useEffect } from "react";
import {
  List,
  Detail,
  Action,
  ActionPanel,
  Form,
  Icon,
  Color,
  showToast,
  Toast,
  useNavigation,
  LocalStorage,
  getPreferenceValues,
} from "@raycast/api";
import { useCachedState } from "@raycast/utils";
import { UI_COLORS, SPIRITUAL_TERMS } from "../config/constants";
import { WitnessOSAPI } from "../api/witnessos-api";

// Onboarding step types
interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: Icon;
  color: Color;
  component: React.ComponentType<OnboardingStepProps>;
  isCompleted: boolean;
  isOptional?: boolean;
}

interface OnboardingStepProps {
  onNext: () => void;
  onSkip?: () => void;
  onBack?: () => void;
  stepData?: any;
  setStepData?: (data: any) => void;
}

interface UserProfile {
  name: string;
  birthDate: string;
  birthTime?: string;
  birthLocation?: string;
  spiritualInterests: string[];
  experienceLevel: string;
  preferredEngines: string[];
  notifications: boolean;
}

// Welcome Step Component
function WelcomeStep({ onNext }: OnboardingStepProps) {
  const markdown = `
# Welcome to WitnessOS! 🌟

Transform your daily routine with AI-powered spiritual guidance and consciousness exploration.

## What You'll Discover

### 🔢 **Numerology**
Uncover your life path, destiny, and soul urge numbers based on your birth date and name.

### 🃏 **Tarot**
Receive guidance through traditional tarot card readings with AI interpretation.

### 🧬 **Human Design**
Explore your unique energetic blueprint and decision-making strategy.

### 📊 **Biorhythms**
Track your physical, emotional, and intellectual cycles for optimal timing.

### ☯️ **I Ching**
Consult the ancient Chinese oracle for wisdom and guidance on life's questions.

## AI-Powered Synthesis

Our advanced AI combines insights from multiple consciousness engines to provide:
- Personalized daily guidance
- Deep spiritual insights
- Practical life advice
- Growth recommendations

---

*Ready to begin your consciousness journey?*
  `;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action
            title="Begin Journey"
            icon={Icon.ArrowRight}
            onAction={onNext}
          />
        </ActionPanel>
      }
    />
  );
}

// Profile Setup Step
function ProfileSetupStep({ onNext, onBack, stepData, setStepData }: OnboardingStepProps) {
  const [profile, setProfile] = useState<Partial<UserProfile>>(stepData || {
    name: "",
    birthDate: "",
    birthTime: "",
    birthLocation: "",
    spiritualInterests: [],
    experienceLevel: "beginner",
    preferredEngines: [],
    notifications: true,
  });

  const handleSubmit = useCallback(async (values: any) => {
    const updatedProfile = { ...profile, ...values };
    setStepData?.(updatedProfile);
    
    // Save to local storage
    await LocalStorage.setItem("witnessos_user_profile", JSON.stringify(updatedProfile));
    
    showToast({
      style: Toast.Style.Success,
      title: "Profile Saved",
      message: "Your spiritual profile has been created!",
    });
    
    onNext();
  }, [profile, setStepData, onNext]);

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Continue"
            icon={Icon.ArrowRight}
            onSubmit={handleSubmit}
          />
          {onBack && (
            <Action
              title="Back"
              icon={Icon.ArrowLeft}
              onAction={onBack}
            />
          )}
        </ActionPanel>
      }
    >
      <Form.Description text="Let's create your spiritual profile to personalize your experience." />
      
      <Form.TextField
        id="name"
        title="Name"
        placeholder="Enter your name"
        defaultValue={profile.name}
        info="Used for numerology calculations and personalization"
      />
      
      <Form.DatePicker
        id="birthDate"
        title="Birth Date"
        defaultValue={profile.birthDate ? new Date(profile.birthDate) : undefined}
        info="Required for numerology, biorhythms, and human design"
      />
      
      <Form.TextField
        id="birthTime"
        title="Birth Time (Optional)"
        placeholder="HH:MM (e.g., 14:30)"
        defaultValue={profile.birthTime}
        info="Enhances human design accuracy"
      />
      
      <Form.TextField
        id="birthLocation"
        title="Birth Location (Optional)"
        placeholder="City, Country"
        defaultValue={profile.birthLocation}
        info="Used for precise astrological calculations"
      />
      
      <Form.TagPicker
        id="spiritualInterests"
        title="Spiritual Interests"
        defaultValue={profile.spiritualInterests}
        info="Help us customize your experience"
      >
        <Form.TagPicker.Item value="meditation" title="Meditation" icon={"🧘"} />
        <Form.TagPicker.Item value="astrology" title="Astrology" icon={"⭐"} />
        <Form.TagPicker.Item value="tarot" title="Tarot" icon={"🃏"} />
        <Form.TagPicker.Item value="numerology" title="Numerology" icon={"🔢"} />
        <Form.TagPicker.Item value="crystals" title="Crystals" icon={"💎"} />
        <Form.TagPicker.Item value="chakras" title="Chakras" icon={"🌈"} />
        <Form.TagPicker.Item value="manifestation" title="Manifestation" icon={"✨"} />
        <Form.TagPicker.Item value="mindfulness" title="Mindfulness" icon={"🌸"} />
      </Form.TagPicker>
      
      <Form.Dropdown
        id="experienceLevel"
        title="Experience Level"
        defaultValue={profile.experienceLevel}
        info="Helps us provide appropriate guidance"
      >
        <Form.Dropdown.Item value="beginner" title="Beginner - New to spiritual practices" icon={"🌱"} />
        <Form.Dropdown.Item value="intermediate" title="Intermediate - Some experience" icon={"🌿"} />
        <Form.Dropdown.Item value="advanced" title="Advanced - Experienced practitioner" icon={"🌳"} />
        <Form.Dropdown.Item value="expert" title="Expert - Deep spiritual knowledge" icon={"🦉"} />
      </Form.Dropdown>
      
      <Form.Checkbox
        id="notifications"
        title="Daily Guidance"
        label="Receive daily spiritual insights and reminders"
        defaultValue={profile.notifications}
      />
    </Form>
  );
}

// Engine Introduction Step
function EngineIntroStep({ onNext, onBack }: OnboardingStepProps) {
  const [selectedEngine, setSelectedEngine] = useState<string | null>(null);
  const { push } = useNavigation();
  
  const engines = [
    {
      id: "numerology",
      title: "Numerology",
      description: "Discover your life path through the power of numbers",
      icon: "🔢",
      color: Color.Blue,
      details: "Numerology reveals the hidden meanings in numbers related to your life. We'll calculate your Life Path, Destiny, Soul Urge, and Personality numbers to provide deep insights into your purpose and potential."
    },
    {
      id: "tarot",
      title: "Tarot",
      description: "Ancient wisdom through symbolic card readings",
      icon: "🃏",
      color: Color.Purple,
      details: "Tarot cards serve as a mirror to your subconscious mind. Our AI-enhanced readings provide guidance on relationships, career, spiritual growth, and life decisions through traditional spreads and interpretations."
    },
    {
      id: "human-design",
      title: "Human Design",
      description: "Your unique energetic blueprint for decision-making",
      icon: "🧬",
      color: Color.Green,
      details: "Human Design combines astrology, I Ching, Kabbalah, and chakras to reveal your energetic blueprint. Discover your Type, Strategy, Authority, and how to make decisions aligned with your true nature."
    },
    {
      id: "biorhythm",
      title: "Biorhythms",
      description: "Track your natural cycles for optimal timing",
      icon: "📊",
      color: Color.Orange,
      details: "Biorhythms track your physical, emotional, and intellectual cycles. Understanding these natural rhythms helps you optimize timing for important decisions, creative work, and personal relationships."
    },
    {
      id: "iching",
      title: "I Ching",
      description: "Ancient Chinese oracle for life guidance",
      icon: "☯️",
      color: Color.Yellow,
      details: "The I Ching, or Book of Changes, is a 3,000-year-old oracle that provides wisdom for navigating life's challenges. Consult the hexagrams for guidance on any situation or decision you're facing."
    }
  ];

  const handleEngineSelect = useCallback((engineId: string) => {
    setSelectedEngine(engineId);
  }, []);

  const handleTryEngine = useCallback(async () => {
    if (!selectedEngine) return;
    
    showToast({
      style: Toast.Style.Animated,
      title: "Preparing Demo",
      message: `Setting up ${engines.find(e => e.id === selectedEngine)?.title} experience...`,
    });
    
    // Simulate engine activation
    setTimeout(() => {
      showToast({
        style: Toast.Style.Success,
        title: "Demo Ready!",
        message: "You can explore this engine anytime from the dashboard.",
      });
      onNext();
    }, 2000);
  }, [selectedEngine, onNext]);

  return (
    <List
      isShowingDetail
      searchBarPlaceholder="Explore consciousness engines..."
      actions={
        <ActionPanel>
          {selectedEngine && (
            <Action
              title="Try This Engine"
              icon={Icon.Play}
              onAction={handleTryEngine}
            />
          )}
          <Action
            title="Continue Tour"
            icon={Icon.ArrowRight}
            onAction={onNext}
          />
          {onBack && (
            <Action
              title="Back"
              icon={Icon.ArrowLeft}
              onAction={onBack}
            />
          )}
        </ActionPanel>
      }
    >
      {engines.map((engine) => (
        <List.Item
          key={engine.id}
          title={engine.title}
          subtitle={engine.description}
          icon={{ source: engine.icon, tintColor: engine.color }}
          accessories={[
            selectedEngine === engine.id ? { icon: Icon.Checkmark } : {}
          ]}
          detail={
            <List.Item.Detail
              markdown={`# ${engine.icon} ${engine.title}\n\n${engine.details}\n\n---\n\n*Select this engine to try a demo experience.*`}
            />
          }
          actions={
            <ActionPanel>
              <Action
                title="Select Engine"
                icon={Icon.Checkmark}
                onAction={() => handleEngineSelect(engine.id)}
              />
              {selectedEngine === engine.id && (
                <Action
                  title="Try Demo"
                  icon={Icon.Play}
                  onAction={handleTryEngine}
                />
              )}
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

// Features Overview Step
function FeaturesOverviewStep({ onNext, onBack }: OnboardingStepProps) {
  const features = [
    {
      title: "AI-Powered Synthesis",
      description: "Combine insights from multiple engines for deeper understanding",
      icon: Icon.Wand,
      color: Color.Purple
    },
    {
      title: "Daily Guidance",
      description: "Receive personalized spiritual insights every day",
      icon: Icon.Calendar,
      color: Color.Blue
    },
    {
      title: "Offline Access",
      description: "Access your readings and insights without internet connection",
      icon: Icon.Download,
      color: Color.Green
    },
    {
      title: "Progress Tracking",
      description: "Monitor your spiritual growth and consciousness evolution",
      icon: Icon.BarChart,
      color: Color.Orange
    },
    {
      title: "Customizable Experience",
      description: "Tailor the interface and features to your preferences",
      icon: Icon.Gear,
      color: Color.Red
    },
    {
      title: "Privacy First",
      description: "All your data stays on your device, completely private",
      icon: Icon.Lock,
      color: Color.SecondaryText
    }
  ];

  return (
    <List
      navigationTitle="Key Features"
      searchBarPlaceholder="Explore features..."
      actions={
        <ActionPanel>
          <Action
            title="Complete Setup"
            icon={Icon.Checkmark}
            onAction={onNext}
          />
          {onBack && (
            <Action
              title="Back"
              icon={Icon.ArrowLeft}
              onAction={onBack}
            />
          )}
        </ActionPanel>
      }
    >
      <List.Section title="What Makes WitnessOS Special">
        {features.map((feature, index) => (
          <List.Item
            key={index}
            title={feature.title}
            subtitle={feature.description}
            icon={{ source: feature.icon, tintColor: feature.color }}
            accessories={[{ text: "✨" }]}
          />
        ))}
      </List.Section>
      
      <List.Section title="Getting Started">
        <List.Item
          title="Access Dashboard"
          subtitle="Use 'Consciousness Dashboard' command to start"
          icon={{ source: Icon.House, tintColor: Color.Blue }}
          accessories={[{ text: "⌘ + Space" }]}
        />
        <List.Item
          title="Quick Actions"
          subtitle="Set up keyboard shortcuts for instant access"
          icon={{ source: Icon.Keyboard, tintColor: Color.Purple }}
          accessories={[{ text: "Preferences" }]}
        />
        <List.Item
          title="Daily Practice"
          subtitle="Make consciousness exploration part of your routine"
          icon={{ source: Icon.Clock, tintColor: Color.Green }}
          accessories={[{ text: "Recommended" }]}
        />
      </List.Section>
    </List>
  );
}

// Completion Step
function CompletionStep({ onNext }: OnboardingStepProps) {
  const { pop } = useNavigation();
  
  const handleComplete = useCallback(async () => {
    await LocalStorage.setItem("witnessos_onboarding_completed", "true");
    
    showToast({
      style: Toast.Style.Success,
      title: "Welcome to WitnessOS!",
      message: "Your consciousness journey begins now.",
    });
    
    // Navigate back to main dashboard
    pop();
  }, [pop]);

  const markdown = `
# 🎉 Welcome to Your Consciousness Journey!

You're all set to explore the depths of spiritual wisdom and personal growth with WitnessOS.

## What's Next?

### 🌅 **Start Your Day**
Begin each morning by checking your daily guidance and biorhythm cycles.

### 🔍 **Explore Engines**
Dive deep into numerology, tarot, human design, biorhythms, and I Ching.

### 🤖 **AI Synthesis**
Let our AI combine insights from multiple engines for comprehensive guidance.

### 📈 **Track Growth**
Monitor your spiritual development and consciousness evolution over time.

## Quick Tips

- **Daily Practice**: Make consciousness exploration a daily habit
- **Trust Intuition**: Use the insights as guidance, but trust your inner wisdom
- **Stay Open**: Approach each reading with curiosity and openness
- **Take Notes**: Keep a spiritual journal of your insights and growth

---

*Your consciousness journey is unique. Trust the process and enjoy the exploration!*

**Ready to begin?**
  `;

  return (
    <Detail
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action
            title="Enter Dashboard"
            icon={Icon.House}
            onAction={handleComplete}
          />
        </ActionPanel>
      }
    />
  );
}

// Main Onboarding Flow Component
export function OnboardingFlow() {
  const [currentStep, setCurrentStep] = useState(0);
  const [stepData, setStepData] = useState<any>({});
  const [isCompleted, setIsCompleted] = useCachedState("witnessos_onboarding_completed", false);
  
  const steps: OnboardingStep[] = [
    {
      id: "welcome",
      title: "Welcome",
      description: "Introduction to WitnessOS",
      icon: Icon.Star,
      color: Color.Yellow,
      component: WelcomeStep,
      isCompleted: false
    },
    {
      id: "profile",
      title: "Profile Setup",
      description: "Create your spiritual profile",
      icon: Icon.Person,
      color: Color.Blue,
      component: ProfileSetupStep,
      isCompleted: false
    },
    {
      id: "engines",
      title: "Explore Engines",
      description: "Discover consciousness tools",
      icon: Icon.Compass,
      color: Color.Purple,
      component: EngineIntroStep,
      isCompleted: false
    },
    {
      id: "features",
      title: "Key Features",
      description: "Learn about capabilities",
      icon: Icon.LightBulb,
      color: Color.Orange,
      component: FeaturesOverviewStep,
      isCompleted: false
    },
    {
      id: "completion",
      title: "Ready to Begin",
      description: "Complete your setup",
      icon: Icon.Checkmark,
      color: Color.Green,
      component: CompletionStep,
      isCompleted: false
    }
  ];

  const handleNext = useCallback(() => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  }, [currentStep, steps.length]);

  const handleBack = useCallback(() => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  }, [currentStep]);

  const handleSkip = useCallback(() => {
    setIsCompleted(true);
  }, [setIsCompleted]);

  // If onboarding is completed, don't show the flow
  if (isCompleted) {
    return null;
  }

  const CurrentStepComponent = steps[currentStep].component;

  return (
    <CurrentStepComponent
      onNext={handleNext}
      onBack={currentStep > 0 ? handleBack : undefined}
      onSkip={handleSkip}
      stepData={stepData}
      setStepData={setStepData}
    />
  );
}

// Onboarding Progress Component
export function OnboardingProgress() {
  const [currentStep, setCurrentStep] = useState(0);
  
  const steps = [
    { title: "Welcome", icon: Icon.Star },
    { title: "Profile", icon: Icon.Person },
    { title: "Engines", icon: Icon.Compass },
    { title: "Features", icon: Icon.LightBulb },
    { title: "Complete", icon: Icon.Checkmark }
  ];

  return (
    <List.Section title="Onboarding Progress">
      {steps.map((step, index) => (
        <List.Item
          key={index}
          title={step.title}
          icon={{
            source: step.icon,
            tintColor: index <= currentStep ? Color.Green : Color.SecondaryText
          }}
          accessories={[
            index < currentStep ? { icon: Icon.Checkmark } :
            index === currentStep ? { text: "Current" } : { text: "Pending" }
          ]}
        />
      ))}
    </List.Section>
  );
}

// Check if onboarding should be shown
export async function shouldShowOnboarding(): Promise<boolean> {
  try {
    const completed = await LocalStorage.getItem("witnessos_onboarding_completed");
    return completed !== "true";
  } catch {
    return true;
  }
}

// Reset onboarding (for testing or re-onboarding)
export async function resetOnboarding(): Promise<void> {
  await LocalStorage.removeItem("witnessos_onboarding_completed");
  await LocalStorage.removeItem("witnessos_user_profile");
  
  showToast({
    style: Toast.Style.Success,
    title: "Onboarding Reset",
    message: "You can now go through the onboarding process again.",
  });
}

export default OnboardingFlow;