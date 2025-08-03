// WitnessOS Raycast Extension - Enhanced Navigation Components
// Advanced navigation, breadcrumbs, and layout components with spiritual theming

import React from "react";
import { List, Detail, ActionPanel, Action, Icon, Color, useNavigation } from "@raycast/api";
import { CONSCIOUSNESS_ENGINES } from "../types";

interface NavigationItem {
  id: string;
  title: string;
  subtitle?: string;
  icon?: string;
  color?: Color;
  onNavigate: () => void;
  badge?: string;
  shortcut?: { modifiers: string[]; key: string };
}

interface SpiritualNavigationProps {
  items: NavigationItem[];
  title?: string;
  searchPlaceholder?: string;
  loading?: boolean;
  spiritualTheme?: boolean;
  showBreadcrumbs?: boolean;
  currentPath?: string[];
}

/**
 * Enhanced navigation component with spiritual theming
 */
export function SpiritualNavigation({
  items,
  title = "Spiritual Navigation",
  searchPlaceholder = "Search consciousness paths...",
  loading = false,
  spiritualTheme = true,
  showBreadcrumbs = false,
  currentPath = []
}: SpiritualNavigationProps) {
  
  const getSpiritualIcon = (icon?: string): string => {
    if (!spiritualTheme) return icon || "📍";
    
    const spiritualIcons: Record<string, string> = {
      "dashboard": "🏯",
      "engines": "⚔️",
      "history": "📜",
      "profile": "👑",
      "settings": "⚙️",
      "ai": "🤖",
      "timeline": "🗓️",
      "analytics": "📊"
    };
    
    return spiritualIcons[icon || ""] || icon || "🌸";
  };

  const getBreadcrumbPath = (): string => {
    if (!showBreadcrumbs || currentPath.length === 0) return "";
    return currentPath.join(" 〉 ");
  };

  return (
    <List 
      isLoading={loading} 
      searchBarPlaceholder={searchPlaceholder}
      navigationTitle={spiritualTheme ? `🌊 ${title}` : title}
    >
      {showBreadcrumbs && currentPath.length > 0 && (
        <List.Item
          title="Current Path"
          subtitle={getBreadcrumbPath()}
          icon="🧭"
          accessories={[
            {
              text: "Breadcrumb",
              icon: {
                source: Icon.ChevronRight,
                tintColor: Color.SecondaryText,
              },
            },
          ]}
        />
      )}
      
      {items.map((item) => (
        <List.Item
          key={item.id}
          title={item.title}
          subtitle={item.subtitle}
          icon={{
            source: getSpiritualIcon(item.icon),
            tintColor: item.color || Color.Blue,
          }}
          accessories={[
            ...(item.badge ? [{
              text: item.badge,
              icon: {
                source: Icon.Circle,
                tintColor: Color.Green,
              },
            }] : []),
          ]}
          actions={
            <ActionPanel>
              <Action
                title={spiritualTheme ? `Channel ${item.title}` : `Open ${item.title}`}
                onAction={item.onNavigate}
                icon={getSpiritualIcon(item.icon)}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

interface TabNavigationProps {
  tabs: Array<{
    id: string;
    title: string;
    icon: string;
    component: React.ReactNode;
    badge?: number;
  }>;
  activeTab: string;
  onTabChange: (tabId: string) => void;
  spiritualTheme?: boolean;
}

/**
 * Tab-based navigation component
 */
export function SpiritualTabNavigation({
  tabs,
  activeTab,
  onTabChange,
  spiritualTheme = true
}: TabNavigationProps) {
  
  const getTabIcon = (tab: any, isActive: boolean): string => {
    if (!spiritualTheme) return tab.icon;
    return isActive ? `✨${tab.icon}` : tab.icon;
  };

  return (
    <List searchBarPlaceholder="Navigate between spiritual realms...">
      <List.Section title={spiritualTheme ? "🌊 Spiritual Realms" : "Navigation Tabs"}>
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <List.Item
              key={tab.id}
              title={isActive ? `${tab.title} (Active)` : tab.title}
              subtitle={isActive ? "Currently channeling this energy" : "Tap to switch realm"}
              icon={{
                source: getTabIcon(tab, isActive),
                tintColor: isActive ? Color.Green : Color.Blue,
              }}
              accessories={[
                ...(tab.badge ? [{
                  text: tab.badge.toString(),
                  icon: {
                    source: Icon.Circle,
                    tintColor: Color.Red,
                  },
                }] : []),
                ...(isActive ? [{
                  icon: {
                    source: Icon.CheckCircle,
                    tintColor: Color.Green,
                  },
                }] : []),
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title={spiritualTheme ? "Channel This Realm" : "Switch Tab"}
                    onAction={() => onTabChange(tab.id)}
                    icon={tab.icon}
                  />
                </ActionPanel>
              }
            />
          );
        })}
      </List.Section>
      
      <List.Section title={spiritualTheme ? "🔮 Active Realm Content" : "Current Tab Content"}>
        <List.Item
          title="Content Area"
          subtitle="The active spiritual realm content appears here"
          icon="📋"
        />
      </List.Section>
    </List>
  );
}

interface QuickActionsProps {
  actions: Array<{
    id: string;
    title: string;
    description: string;
    icon: string;
    onAction: () => void;
    shortcut?: string;
    category?: string;
  }>;
  spiritualTheme?: boolean;
}

/**
 * Quick actions component for common tasks
 */
export function SpiritualQuickActions({
  actions,
  spiritualTheme = true
}: QuickActionsProps) {
  
  const groupedActions = actions.reduce((groups, action) => {
    const category = action.category || "General";
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(action);
    return groups;
  }, {} as Record<string, typeof actions>);

  const getSpiritualCategoryTitle = (category: string): string => {
    if (!spiritualTheme) return category;
    
    const spiritualCategories: Record<string, string> = {
      "General": "🌸 Basic Techniques",
      "Engines": "⚔️ Zanpakuto Arts",
      "Analysis": "🔮 Divination Methods",
      "Settings": "⚙️ Spiritual Configuration",
      "Advanced": "👑 Master Techniques"
    };
    
    return spiritualCategories[category] || `✨ ${category}`;
  };

  return (
    <List searchBarPlaceholder={spiritualTheme ? "Search spiritual techniques..." : "Search actions..."}>
      {Object.entries(groupedActions).map(([category, categoryActions]) => (
        <List.Section key={category} title={getSpiritualCategoryTitle(category)}>
          {categoryActions.map((action) => (
            <List.Item
              key={action.id}
              title={action.title}
              subtitle={action.description}
              icon={action.icon}
              accessories={[
                ...(action.shortcut ? [{
                  text: action.shortcut,
                  tooltip: "Keyboard shortcut",
                }] : []),
              ]}
              actions={
                <ActionPanel>
                  <Action
                    title={spiritualTheme ? `Execute ${action.title}` : action.title}
                    onAction={action.onAction}
                    icon={action.icon}
                  />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      ))}
    </List>
  );
}

interface ContextualMenuProps {
  title: string;
  items: Array<{
    id: string;
    title: string;
    onAction: () => void;
    icon?: string;
    destructive?: boolean;
    disabled?: boolean;
  }>;
  spiritualTheme?: boolean;
}

/**
 * Contextual menu component for actions
 */
export function SpiritualContextualMenu({
  title,
  items,
  spiritualTheme = true
}: ContextualMenuProps) {
  
  const getSpiritualActionTitle = (item: any): string => {
    if (!spiritualTheme) return item.title;
    
    if (item.destructive) return `💥 ${item.title}`;
    if (item.disabled) return `🚫 ${item.title}`;
    return `⚡ ${item.title}`;
  };

  return (
    <ActionPanel title={spiritualTheme ? `🌊 ${title}` : title}>
      <ActionPanel.Section>
        {items.map((item) => (
          <Action
            key={item.id}
            title={getSpiritualActionTitle(item)}
            onAction={item.onAction}
            icon={item.icon || (item.destructive ? Icon.Trash : Icon.ArrowRight)}
            style={item.destructive ? Action.Style.Destructive : Action.Style.Regular}
          />
        ))}
      </ActionPanel.Section>
    </ActionPanel>
  );
}

interface NavigationStackProps {
  children: React.ReactNode;
  title?: string;
  spiritualTheme?: boolean;
}

/**
 * Navigation stack wrapper for consistent navigation
 */
export function SpiritualNavigationStack({
  children,
  title,
  spiritualTheme = true
}: NavigationStackProps) {
  const { push, pop } = useNavigation();
  
  // This is a conceptual wrapper - Raycast handles navigation internally
  return (
    <>
      {children}
    </>
  );
}

interface EngineNavigationProps {
  onEngineSelect: (engineId: string) => void;
  selectedEngines?: string[];
  filterByTier?: "basic" | "advanced" | "master";
  spiritualTheme?: boolean;
}

/**
 * Specialized navigation for consciousness engines
 */
export function ConsciousnessEngineNavigation({
  onEngineSelect,
  selectedEngines = [],
  filterByTier,
  spiritualTheme = true
}: EngineNavigationProps) {
  
  const engines = Object.entries(CONSCIOUSNESS_ENGINES)
    .filter(([_, engine]) => !filterByTier || engine.tier === filterByTier)
    .map(([id, engine]) => ({
      id,
      title: engine.translation,
      subtitle: `${engine.japaneseName} - ${engine.tier} tier`,
      icon: engine.icon,
      color: engine.tier === "master" ? Color.Purple : 
             engine.tier === "advanced" ? Color.Orange : Color.Blue,
      onNavigate: () => onEngineSelect(id),
      badge: selectedEngines.includes(id) ? "Selected" : undefined
    }));

  return (
    <SpiritualNavigation
      items={engines}
      title="Consciousness Engines"
      searchPlaceholder="Search spiritual engines..."
      spiritualTheme={spiritualTheme}
    />
  );
}

export {
  SpiritualNavigation as Navigation,
  SpiritualTabNavigation as TabNavigation,
  SpiritualQuickActions as QuickActions,
  SpiritualContextualMenu as ContextualMenu,
  SpiritualNavigationStack as NavigationStack,
};