// WitnessOS Raycast Extension - Accessibility Enhancement Components
// Comprehensive accessibility features with spiritual theming

import React, { useState, useEffect } from "react";
import { List, Detail, ActionPanel, Action, Icon, Color, showToast, Toast } from "@raycast/api";

interface AccessibilityState {
  highContrast: boolean;
  reducedMotion: boolean;
  screenReaderMode: boolean;
  fontSize: "small" | "medium" | "large";
  colorBlindnessSupport: "none" | "protanopia" | "deuteranopia" | "tritanopia";
}

interface AccessibleComponentProps {
  children: React.ReactNode;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  accessibilityRole?: string;
  spiritualTheme?: boolean;
}

/**
 * Enhanced accessibility wrapper component
 */
export function AccessibleWrapper({
  children,
  accessibilityLabel,
  accessibilityHint,
  accessibilityRole,
  spiritualTheme = true
}: AccessibleComponentProps) {
  
  const [accessibilityState, setAccessibilityState] = useState<AccessibilityState>({
    highContrast: false,
    reducedMotion: false,
    screenReaderMode: false,
    fontSize: "medium",
    colorBlindnessSupport: "none"
  });

  // Enhanced accessibility attributes
  const enhancedProps = {
    "aria-label": accessibilityLabel,
    "aria-describedby": accessibilityHint,
    "role": accessibilityRole,
    "data-spiritual-theme": spiritualTheme,
    "data-high-contrast": accessibilityState.highContrast,
    "data-reduced-motion": accessibilityState.reducedMotion
  };

  return (
    <div {...enhancedProps}>
      {children}
    </div>
  );
}

interface ScreenReaderAnnouncementProps {
  message: string;
  priority?: "polite" | "assertive";
  spiritualTheme?: boolean;
}

/**
 * Screen reader announcement component
 */
export function ScreenReaderAnnouncement({
  message,
  priority = "polite",
  spiritualTheme = true
}: ScreenReaderAnnouncementProps) {
  
  useEffect(() => {
    const spiritualMessage = spiritualTheme ? `🌊 ${message}` : message;
    
    // Announce to screen readers
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', priority);
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    announcement.style.width = '1px';
    announcement.style.height = '1px';
    announcement.style.overflow = 'hidden';
    announcement.textContent = spiritualMessage;
    
    document.body.appendChild(announcement);
    
    // Clean up after announcement
    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }, [message, priority, spiritualTheme]);

  return null;
}

interface KeyboardNavigationProps {
  items: Array<{
    id: string;
    title: string;
    onActivate: () => void;
    shortcut?: string;
  }>;
  onEscape?: () => void;
  spiritualTheme?: boolean;
}

/**
 * Enhanced keyboard navigation component
 */
export function KeyboardNavigationHelper({
  items,
  onEscape,
  spiritualTheme = true
}: KeyboardNavigationProps) {
  
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [keyboardHelpVisible, setKeyboardHelpVisible] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setFocusedIndex((prev) => (prev + 1) % items.length);
          break;
        case 'ArrowUp':
          event.preventDefault();
          setFocusedIndex((prev) => (prev - 1 + items.length) % items.length);
          break;
        case 'Enter':
        case ' ':
          event.preventDefault();
          items[focusedIndex]?.onActivate();
          break;
        case 'Escape':
          event.preventDefault();
          onEscape?.();
          break;
        case '?':
          if (event.shiftKey) {
            event.preventDefault();
            setKeyboardHelpVisible(!keyboardHelpVisible);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [items, focusedIndex, onEscape, keyboardHelpVisible]);

  const keyboardShortcuts = [
    { key: "↑/↓", description: "Navigate items" },
    { key: "Enter/Space", description: "Activate item" },
    { key: "Escape", description: "Go back" },
    { key: "Shift+?", description: "Show this help" },
    ...(spiritualTheme ? [
      { key: "Cmd+K", description: "Quick spiritual search" },
      { key: "Cmd+E", description: "Access engines" }
    ] : [])
  ];

  if (keyboardHelpVisible) {
    return (
      <List>
        <List.Section title={spiritualTheme ? "🎹 Spiritual Keyboard Techniques" : "Keyboard Shortcuts"}>
          {keyboardShortcuts.map((shortcut, index) => (
            <List.Item
              key={index}
              title={shortcut.key}
              subtitle={shortcut.description}
              icon={spiritualTheme ? "⚡" : "⌨️"}
            />
          ))}
        </List.Section>
        
        <List.Section title="Actions">
          <List.Item
            title="Close Help"
            subtitle="Press Shift+? again or Escape"
            icon={Icon.XMarkCircle}
            actions={
              <ActionPanel>
                <Action
                  title="Close Help"
                  onAction={() => setKeyboardHelpVisible(false)}
                  icon={Icon.XMarkCircle}
                />
              </ActionPanel>
            }
          />
        </List.Section>
      </List>
    );
  }

  return null;
}

interface ColorContrastProps {
  children: React.ReactNode;
  highContrast?: boolean;
  colorBlindnessType?: "none" | "protanopia" | "deuteranopia" | "tritanopia";
  spiritualTheme?: boolean;
}

/**
 * Color contrast and color blindness support component
 */
export function ColorContrastEnhancer({
  children,
  highContrast = false,
  colorBlindnessType = "none",
  spiritualTheme = true
}: ColorContrastProps) {
  
  const getAccessibleColors = () => {
    if (colorBlindnessType === "protanopia") {
      // Red-blind friendly colors
      return {
        primary: Color.Blue,
        secondary: Color.Yellow,
        success: Color.Blue,
        warning: Color.Yellow,
        error: Color.Orange
      };
    }
    
    if (colorBlindnessType === "deuteranopia") {
      // Green-blind friendly colors
      return {
        primary: Color.Blue,
        secondary: Color.Purple,
        success: Color.Blue,
        warning: Color.Orange,
        error: Color.Red
      };
    }
    
    if (colorBlindnessType === "tritanopia") {
      // Blue-blind friendly colors
      return {
        primary: Color.Red,
        secondary: Color.Green,
        success: Color.Green,
        warning: Color.Orange,
        error: Color.Red
      };
    }
    
    // Default high contrast colors
    if (highContrast) {
      return {
        primary: Color.PrimaryText,
        secondary: Color.SecondaryText,
        success: Color.Green,
        warning: Color.Yellow,
        error: Color.Red
      };
    }
    
    // Standard colors
    return {
      primary: Color.Blue,
      secondary: Color.Purple,
      success: Color.Green,
      warning: Color.Orange,
      error: Color.Red
    };
  };

  const accessibleColors = getAccessibleColors();
  
  // Apply color context to children
  return (
    <div 
      data-high-contrast={highContrast}
      data-color-blindness={colorBlindnessType}
      data-spiritual-theme={spiritualTheme}
      style={{
        filter: highContrast ? 'contrast(1.5)' : 'none'
      }}
    >
      {children}
    </div>
  );
}

interface FocusManagementProps {
  children: React.ReactNode;
  autoFocus?: boolean;
  trapFocus?: boolean;
  restoreFocus?: boolean;
  spiritualTheme?: boolean;
}

/**
 * Focus management component for accessibility
 */
export function FocusManager({
  children,
  autoFocus = false,
  trapFocus = false,
  restoreFocus = true,
  spiritualTheme = true
}: FocusManagementProps) {
  
  const [previousFocus, setPreviousFocus] = useState<Element | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoFocus && containerRef.current) {
      // Store previous focus
      setPreviousFocus(document.activeElement);
      
      // Focus first focusable element
      const focusableElements = containerRef.current.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      if (focusableElements.length > 0) {
        (focusableElements[0] as HTMLElement).focus();
      }
    }
    
    return () => {
      // Restore focus on unmount
      if (restoreFocus && previousFocus) {
        (previousFocus as HTMLElement).focus();
      }
    };
  }, [autoFocus, restoreFocus]);

  useEffect(() => {
    if (!trapFocus || !containerRef.current) return;
    
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      
      const focusableElements = containerRef.current!.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      
      const firstElement = focusableElements[0] as HTMLElement;
      const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;
      
      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };
    
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [trapFocus]);

  return (
    <div 
      ref={containerRef}
      data-focus-trap={trapFocus}
      data-spiritual-theme={spiritualTheme}
    >
      {children}
    </div>
  );
}

interface AccessibilitySettingsProps {
  onSettingsChange: (settings: Partial<AccessibilityState>) => void;
  currentSettings: AccessibilityState;
  spiritualTheme?: boolean;
}

/**
 * Accessibility settings component
 */
export function AccessibilitySettings({
  onSettingsChange,
  currentSettings,
  spiritualTheme = true
}: AccessibilitySettingsProps) {
  
  const settingsItems = [
    {
      id: "highContrast",
      title: spiritualTheme ? "🌓 High Contrast Vision" : "High Contrast",
      subtitle: "Enhance visual clarity for better readability",
      value: currentSettings.highContrast,
      onToggle: () => onSettingsChange({ highContrast: !currentSettings.highContrast })
    },
    {
      id: "reducedMotion",
      title: spiritualTheme ? "🧘 Reduced Motion" : "Reduced Motion",
      subtitle: "Minimize animations and transitions",
      value: currentSettings.reducedMotion,
      onToggle: () => onSettingsChange({ reducedMotion: !currentSettings.reducedMotion })
    },
    {
      id: "screenReaderMode",
      title: spiritualTheme ? "👁️ Screen Reader Mode" : "Screen Reader Mode",
      subtitle: "Optimize for screen reader compatibility",
      value: currentSettings.screenReaderMode,
      onToggle: () => onSettingsChange({ screenReaderMode: !currentSettings.screenReaderMode })
    }
  ];

  const fontSizeOptions = [
    { id: "small", title: "Small", subtitle: "Compact text size" },
    { id: "medium", title: "Medium", subtitle: "Standard text size" },
    { id: "large", title: "Large", subtitle: "Enhanced readability" }
  ];

  const colorBlindnessOptions = [
    { id: "none", title: "None", subtitle: "Standard color vision" },
    { id: "protanopia", title: "Protanopia", subtitle: "Red-blind support" },
    { id: "deuteranopia", title: "Deuteranopia", subtitle: "Green-blind support" },
    { id: "tritanopia", title: "Tritanopia", subtitle: "Blue-blind support" }
  ];

  return (
    <List>
      <List.Section title={spiritualTheme ? "♿ Spiritual Accessibility" : "Accessibility Settings"}>
        {settingsItems.map((item) => (
          <List.Item
            key={item.id}
            title={item.title}
            subtitle={item.subtitle}
            icon={item.value ? Icon.CheckCircle : Icon.Circle}
            accessories={[
              {
                text: item.value ? "Enabled" : "Disabled",
                icon: {
                  source: item.value ? Icon.Check : Icon.Minus,
                  tintColor: item.value ? Color.Green : Color.SecondaryText,
                },
              },
            ]}
            actions={
              <ActionPanel>
                <Action
                  title={item.value ? "Disable" : "Enable"}
                  onAction={item.onToggle}
                  icon={item.value ? Icon.XMarkCircle : Icon.CheckCircle}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
      
      <List.Section title={spiritualTheme ? "📝 Text Size Preference" : "Font Size"}>
        {fontSizeOptions.map((option) => (
          <List.Item
            key={option.id}
            title={option.title}
            subtitle={option.subtitle}
            icon={currentSettings.fontSize === option.id ? Icon.CheckCircle : Icon.Circle}
            actions={
              <ActionPanel>
                <Action
                  title={`Set ${option.title}`}
                  onAction={() => onSettingsChange({ fontSize: option.id as any })}
                  icon={Icon.Text}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
      
      <List.Section title={spiritualTheme ? "🎨 Color Vision Support" : "Color Blindness Support"}>
        {colorBlindnessOptions.map((option) => (
          <List.Item
            key={option.id}
            title={option.title}
            subtitle={option.subtitle}
            icon={currentSettings.colorBlindnessSupport === option.id ? Icon.CheckCircle : Icon.Circle}
            actions={
              <ActionPanel>
                <Action
                  title={`Set ${option.title}`}
                  onAction={() => onSettingsChange({ colorBlindnessSupport: option.id as any })}
                  icon={Icon.EyeDropper}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
    </List>
  );
}

export {
  AccessibleWrapper as Wrapper,
  ScreenReaderAnnouncement as Announcement,
  KeyboardNavigationHelper as KeyboardHelper,
  ColorContrastEnhancer as ContrastEnhancer,
  AccessibilitySettings as Settings,
};