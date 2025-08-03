// WitnessOS Raycast Extension - Enhanced Form Components
// Advanced form elements with validation, accessibility, and spiritual theming

import React, { useState, useEffect } from "react";
import { Form, ActionPanel, Action, Icon, Color, showToast, Toast, Keyboard } from "@raycast/api";
import { CONSCIOUSNESS_ENGINES } from "../types";

interface ValidationRule {
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  custom?: (value: string) => string | null;
}

interface FormFieldProps {
  id: string;
  title: string;
  value: string;
  onChange: (value: string) => void;
  validation?: ValidationRule;
  placeholder?: string;
  info?: string;
  error?: string;
  spiritualTheme?: boolean;
}

/**
 * Enhanced text field with validation and spiritual theming
 */
export function SpiritualTextField({
  id,
  title,
  value,
  onChange,
  validation,
  placeholder,
  info,
  error,
  spiritualTheme = true
}: FormFieldProps) {
  const [localError, setLocalError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const validateField = (fieldValue: string): string | null => {
    if (!validation) return null;

    if (validation.required && !fieldValue.trim()) {
      return spiritualTheme ? "This spiritual field requires your energy" : "This field is required";
    }

    if (validation.minLength && fieldValue.length < validation.minLength) {
      return spiritualTheme 
        ? `Channel at least ${validation.minLength} characters of spiritual energy`
        : `Minimum ${validation.minLength} characters required`;
    }

    if (validation.maxLength && fieldValue.length > validation.maxLength) {
      return spiritualTheme
        ? `Spiritual energy overflow - maximum ${validation.maxLength} characters`
        : `Maximum ${validation.maxLength} characters allowed`;
    }

    if (validation.pattern && !validation.pattern.test(fieldValue)) {
      return spiritualTheme
        ? "The spiritual pattern doesn't align with cosmic frequencies"
        : "Invalid format";
    }

    if (validation.custom) {
      return validation.custom(fieldValue);
    }

    return null;
  };

  const handleChange = (newValue: string) => {
    onChange(newValue);
    if (touched) {
      setLocalError(validateField(newValue));
    }
  };

  const handleBlur = () => {
    setTouched(true);
    setLocalError(validateField(value));
  };

  const displayError = error || localError;
  const spiritualPlaceholder = spiritualTheme && placeholder 
    ? `🌸 ${placeholder}` 
    : placeholder;

  return (
    <Form.TextField
      id={id}
      title={spiritualTheme ? `⚡ ${title}` : title}
      value={value}
      onChange={handleChange}
      onBlur={handleBlur}
      placeholder={spiritualPlaceholder}
      info={info}
      error={displayError || undefined}
    />
  );
}

interface SpiritualDropdownProps {
  id: string;
  title: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{
    value: string;
    title: string;
    icon?: string;
    description?: string;
  }>;
  placeholder?: string;
  info?: string;
  spiritualTheme?: boolean;
  groupBy?: (option: any) => string;
}

/**
 * Enhanced dropdown with spiritual theming and grouping
 */
export function SpiritualDropdown({
  id,
  title,
  value,
  onChange,
  options,
  placeholder,
  info,
  spiritualTheme = true,
  groupBy
}: SpiritualDropdownProps) {
  const spiritualTitle = spiritualTheme ? `🔮 ${title}` : title;
  const spiritualPlaceholder = spiritualTheme && placeholder 
    ? `Choose your spiritual ${placeholder.toLowerCase()}...` 
    : placeholder;

  if (groupBy) {
    const grouped = options.reduce((groups, option) => {
      const group = groupBy(option);
      if (!groups[group]) {
        groups[group] = [];
      }
      groups[group].push(option);
      return groups;
    }, {} as Record<string, typeof options>);

    return (
      <Form.Dropdown
        id={id}
        title={spiritualTitle}
        value={value}
        onChange={onChange}
        placeholder={spiritualPlaceholder}
        info={info}
      >
        {Object.entries(grouped).map(([groupName, groupOptions]) => (
          <Form.Dropdown.Section key={groupName} title={groupName}>
            {groupOptions.map((option) => (
              <Form.Dropdown.Item
                key={option.value}
                value={option.value}
                title={option.title}
                icon={option.icon}
              />
            ))}
          </Form.Dropdown.Section>
        ))}
      </Form.Dropdown>
    );
  }

  return (
    <Form.Dropdown
      id={id}
      title={spiritualTitle}
      value={value}
      onChange={onChange}
      placeholder={spiritualPlaceholder}
      info={info}
    >
      {options.map((option) => (
        <Form.Dropdown.Item
          key={option.value}
          value={option.value}
          title={option.title}
          icon={option.icon}
        />
      ))}
    </Form.Dropdown>
  );
}

interface SpiritualTagPickerProps {
  id: string;
  title: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: Array<{
    value: string;
    title: string;
    icon?: string;
    description?: string;
  }>;
  placeholder?: string;
  info?: string;
  spiritualTheme?: boolean;
  maxSelections?: number;
}

/**
 * Enhanced tag picker with spiritual theming and limits
 */
export function SpiritualTagPicker({
  id,
  title,
  value,
  onChange,
  options,
  placeholder,
  info,
  spiritualTheme = true,
  maxSelections
}: SpiritualTagPickerProps) {
  const spiritualTitle = spiritualTheme ? `✨ ${title}` : title;
  const enhancedInfo = maxSelections 
    ? `${info || ""} (Maximum ${maxSelections} selections)`.trim()
    : info;

  const handleChange = (newValue: string[]) => {
    if (maxSelections && newValue.length > maxSelections) {
      showToast({
        style: Toast.Style.Failure,
        title: spiritualTheme ? "Spiritual Energy Overflow" : "Selection Limit Exceeded",
        message: spiritualTheme 
          ? `Your spiritual energy can only channel ${maxSelections} engines at once`
          : `Maximum ${maxSelections} selections allowed`,
      });
      return;
    }
    onChange(newValue);
  };

  return (
    <Form.TagPicker
      id={id}
      title={spiritualTitle}
      value={value}
      onChange={handleChange}
      placeholder={placeholder}
      info={enhancedInfo}
    >
      {options.map((option) => (
        <Form.TagPicker.Item
          key={option.value}
          value={option.value}
          title={option.title}
          icon={option.icon}
        />
      ))}
    </Form.TagPicker>
  );
}

interface ConsciousnessEnginePickerProps {
  id: string;
  title?: string;
  value: string[];
  onChange: (value: string[]) => void;
  maxSelections?: number;
  filterByTier?: "basic" | "advanced" | "master";
  info?: string;
}

/**
 * Specialized consciousness engine picker
 */
export function ConsciousnessEnginePicker({
  id,
  title = "Consciousness Engines",
  value,
  onChange,
  maxSelections = 5,
  filterByTier,
  info
}: ConsciousnessEnginePickerProps) {
  const engines = Object.entries(CONSCIOUSNESS_ENGINES)
    .filter(([_, engine]) => !filterByTier || engine.tier === filterByTier)
    .map(([id, engine]) => ({
      value: id,
      title: engine.translation,
      icon: engine.icon,
      description: `${engine.japaneseName} - ${engine.translation}`,
    }));

  const groupByTier = (option: any) => {
    const engine = CONSCIOUSNESS_ENGINES[option.value as keyof typeof CONSCIOUSNESS_ENGINES];
    switch (engine.tier) {
      case "master": return "🏆 Master Tier";
      case "advanced": return "⚡ Advanced Tier";
      case "basic": return "🌸 Basic Tier";
      default: return "⚔️ Zanpakuto Tier";
    }
  };

  return (
    <SpiritualTagPicker
      id={id}
      title={title}
      value={value}
      onChange={onChange}
      options={engines}
      maxSelections={maxSelections}
      info={info || "Select consciousness engines for your spiritual analysis"}
      spiritualTheme={true}
    />
  );
}

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  spiritualTheme?: boolean;
}

/**
 * Enhanced form section with spiritual theming
 */
export function SpiritualFormSection({
  title,
  children,
  collapsible = false,
  defaultExpanded = true,
  spiritualTheme = true
}: FormSectionProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  
  const spiritualTitle = spiritualTheme ? `🌊 ${title}` : title;
  
  if (collapsible) {
    return (
      <>
        <Form.Separator />
        <Form.Description
          title={spiritualTitle}
          text={expanded ? "Click to collapse" : "Click to expand"}
        />
        {expanded && children}
      </>
    );
  }

  return (
    <>
      <Form.Separator />
      <Form.Description title={spiritualTitle} text="" />
      {children}
    </>
  );
}

interface QuickActionButtonProps {
  title: string;
  onAction: () => void;
  icon?: string;
  shortcut?: Keyboard.Shortcut;
  style?: "primary" | "secondary" | "destructive";
  spiritualTheme?: boolean;
}

/**
 * Enhanced action button with spiritual theming
 */
export function SpiritualActionButton({
  title,
  onAction,
  icon = "⚡",
  shortcut,
  style = "primary",
  spiritualTheme = true
}: QuickActionButtonProps) {
  const spiritualTitle = spiritualTheme ? `${icon} ${title}` : title;
  
  const getActionIcon = () => {
    switch (style) {
      case "primary": return Icon.Checkmark;
      case "secondary": return Icon.ArrowRight;
      case "destructive": return Icon.Trash;
      default: return Icon.Checkmark;
    }
  };

  return (
    <Action
      title={spiritualTitle}
      onAction={onAction}
      icon={spiritualTheme ? icon : getActionIcon()}
      shortcut={shortcut}
    />
  );
}

interface FormValidationSummaryProps {
  errors: Record<string, string>;
  spiritualTheme?: boolean;
}

/**
 * Form validation summary component
 */
export function FormValidationSummary({
  errors,
  spiritualTheme = true
}: FormValidationSummaryProps) {
  const errorCount = Object.keys(errors).length;
  
  if (errorCount === 0) return null;

  const title = spiritualTheme 
    ? `⚠️ Spiritual Energy Imbalances Detected (${errorCount})`
    : `Validation Errors (${errorCount})`;

  const description = spiritualTheme
    ? "Please align your spiritual energy by correcting the following:"
    : "Please correct the following errors:";

  return (
    <>
      <Form.Separator />
      <Form.Description
        title={title}
        text={`${description}\n\n${Object.entries(errors)
          .map(([field, error]) => `• ${field}: ${error}`)
          .join("\n")}`}
      />
    </>
  );
}

// Export all components
export {
  SpiritualTextField as TextField,
  SpiritualDropdown as Dropdown,
  SpiritualTagPicker as TagPicker,
  SpiritualFormSection as FormSection,
  SpiritualActionButton as ActionButton,
};