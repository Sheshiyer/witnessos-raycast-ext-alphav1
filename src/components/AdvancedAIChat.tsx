// WitnessOS Raycast Extension - Advanced AI Chat Component
// Enhanced AI chat with memory, context awareness, and personalized responses

import React, { useState, useEffect, useCallback } from "react";
import {
  List,
  Detail,
  Action,
  ActionPanel,
  Form,
  useNavigation,
  showToast,
  Toast,
  Icon,
  Color
} from "@raycast/api";
import { useAdvancedAI, AISynthesisMode } from "../hooks/useAdvancedAI";
import { type AIMemoryEntry } from "../utils/advanced-ai-features";
import { EngineResult } from "../types";
import { SPIRITUAL_TERMS, UI_COLORS } from "../config/constants";

interface AdvancedAIChatProps {
  initialQuery?: string;
  engineResults?: EngineResult[];
  mode?: AISynthesisMode;
}

interface ChatMessage {
  id: string;
  type: 'user' | 'ai';
  content: string;
  timestamp: Date;
  mode?: AISynthesisMode;
  confidence?: number;
  suggestions?: string[];
  memoryId?: string;
}

/**
 * Advanced AI Chat Component with Memory and Context Awareness
 * 
 * Features:
 * - Multiple synthesis modes (mystical, analytical, practical, etc.)
 * - Conversation memory and context awareness
 * - Personalized responses based on user preferences
 * - Quality feedback and continuous learning
 * - Integration with consciousness engines
 */
export function AdvancedAIChat({ 
  initialQuery = "", 
  engineResults = [],
  mode = AISynthesisMode.MYSTICAL 
}: AdvancedAIChatProps) {
  const { push } = useNavigation();
  const {
    generateResponse,
    isLoading,
    error,
    updateUserContext,
    context,
    provideFeedback,
    getConversationHistory,
    isInitialized
  } = useAdvancedAI();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMode, setCurrentMode] = useState<AISynthesisMode>(mode);
  const [showHistory, setShowHistory] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<AIMemoryEntry[]>([]);

  // Load conversation history on mount
  useEffect(() => {
    const loadHistory = async () => {
      try {
        const history = await getConversationHistory({ limit: 20 });
        setConversationHistory(history);
      } catch (err) {
        console.error('Failed to load conversation history:', err);
      }
    };

    if (isInitialized) {
      loadHistory();
    }
  }, [isInitialized, getConversationHistory]);

  // Process initial query if provided
  useEffect(() => {
    if (initialQuery && isInitialized && messages.length === 0) {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery, isInitialized]);

  /**
   * Handle sending a message to the AI
   */
  const handleSendMessage = useCallback(async (query: string) => {
    if (!query.trim() || isLoading) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: `user_${Date.now()}`,
      type: 'user',
      content: query,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      // Generate AI response with advanced features
      const response = await generateResponse(query, {
        mode: currentMode,
        includeMemory: true,
        includeContext: true,
        storeInMemory: true,
        engineResults,
        importance: 7,
        tags: ['chat', currentMode, 'user-interaction'],
        enableLearning: true
      });

      // Add AI message
      const aiMessage: ChatMessage = {
        id: `ai_${Date.now()}`,
        type: 'ai',
        content: response.response,
        timestamp: new Date(),
        mode: response.mode,
        confidence: response.confidence,
        suggestions: response.suggestions,
        memoryId: `memory_${Date.now()}` // Simplified - would get actual memory ID
      };
      setMessages(prev => [...prev, aiMessage]);

      // Show success toast
      await showToast({
        style: Toast.Style.Success,
        title: "Response Generated",
        message: `${SPIRITUAL_TERMS.STATUS.COMPLETE} (${Math.round(response.confidence * 100)}% confidence)`
      });

    } catch (err) {
      console.error('Failed to generate AI response:', err);
      
      // Add error message
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        type: 'ai',
        content: `I apologize, but I encountered an error while processing your request. Please try again or rephrase your question.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  }, [generateResponse, currentMode, engineResults, isLoading]);

  /**
   * Handle feedback on AI responses
   */
  const handleFeedback = useCallback(async (
    messageId: string,
    feedback: 'positive' | 'negative' | 'neutral'
  ) => {
    const message = messages.find(m => m.id === messageId);
    if (!message || !message.memoryId) return;

    try {
      await provideFeedback(message.memoryId, feedback);
      
      await showToast({
        style: Toast.Style.Success,
        title: "Feedback Recorded",
        message: "Thank you for helping improve the AI"
      });
    } catch (err) {
      console.error('Failed to provide feedback:', err);
    }
  }, [messages, provideFeedback]);

  /**
   * Switch synthesis mode
   */
  const switchMode = useCallback((newMode: AISynthesisMode) => {
    setCurrentMode(newMode);
    showToast({
      style: Toast.Style.Success,
      title: "Mode Changed",
      message: `Switched to ${newMode} synthesis mode`
    });
  }, []);

  /**
   * Clear conversation
   */
  const clearConversation = useCallback(() => {
    setMessages([]);
    showToast({
      style: Toast.Style.Success,
      title: "Conversation Cleared",
      message: "Chat history has been reset"
    });
  }, []);

  if (!isInitialized) {
    return (
      <Detail
        markdown="# Initializing Advanced AI\n\nPlease wait while the consciousness synthesis engine initializes..."
        isLoading={true}
      />
    );
  }

  if (showHistory) {
    return (
      <ConversationHistoryView
        history={conversationHistory}
        onBack={() => setShowHistory(false)}
        onSelectConversation={(memory) => {
          // Load conversation into current chat
          const userMessage: ChatMessage = {
            id: `history_user_${Date.now()}`,
            type: 'user',
            content: memory.userQuery,
            timestamp: new Date(memory.timestamp)
          };
          const aiMessage: ChatMessage = {
            id: `history_ai_${Date.now()}`,
            type: 'ai',
            content: memory.aiResponse,
            timestamp: new Date(memory.timestamp),
            memoryId: memory.id
          };
          setMessages([userMessage, aiMessage]);
          setShowHistory(false);
        }}
      />
    );
  }

  return (
    <List
      isLoading={isLoading}
      searchBarPlaceholder="Ask Ishiki no Ōja for spiritual guidance..."
      onSearchTextChange={(text) => {
        // Handle real-time search if needed
      }}
      actions={
        <ActionPanel>
          <Action
            title="Send Message"
            icon={Icon.Message}
            onAction={() => {
              push(<MessageForm onSubmit={handleSendMessage} currentMode={currentMode} />);
            }}
          />
          <Action
            title="View History"
            icon={Icon.Clock}
            onAction={() => setShowHistory(true)}
          />
          <Action
            title="Clear Chat"
            icon={Icon.Trash}
            style={Action.Style.Destructive}
            onAction={clearConversation}
          />
          <ActionPanel.Section title="Synthesis Modes">
            {Object.values(AISynthesisMode).map(mode => (
              <Action
                key={mode}
                title={`Switch to ${mode.charAt(0).toUpperCase() + mode.slice(1)}`}
                icon={getModeIcon(mode)}
                onAction={() => switchMode(mode)}
              />
            ))}
          </ActionPanel.Section>
        </ActionPanel>
      }
    >
      {messages.length === 0 ? (
        <List.EmptyView
          title="Welcome to Advanced AI Chat"
          description={`Current mode: ${currentMode}\n\nAsk Ishiki no Ōja (意識の王者) for spiritual guidance and consciousness insights.`}
          icon={Icon.Message}
          actions={
            <ActionPanel>
              <Action
                title="Start Conversation"
                icon={Icon.Message}
                onAction={() => {
                  push(<MessageForm onSubmit={handleSendMessage} currentMode={currentMode} />);
                }}
              />
            </ActionPanel>
          }
        />
      ) : (
        messages.map((message) => (
          <ChatMessageItem
            key={message.id}
            message={message}
            onFeedback={handleFeedback}
            onReply={(content) => handleSendMessage(content)}
          />
        ))
      )}
    </List>
  );
}

/**
 * Individual chat message component
 */
function ChatMessageItem({
  message,
  onFeedback,
  onReply
}: {
  message: ChatMessage;
  onFeedback: (messageId: string, feedback: 'positive' | 'negative' | 'neutral') => void;
  onReply: (content: string) => void;
}) {
  const { push } = useNavigation();
  
  const isUser = message.type === 'user';
  const icon = isUser ? Icon.Person : Icon.Wand;
  const title = isUser ? "You" : "Ishiki no Ōja";
  const subtitle = message.mode ? `${message.mode} mode` : undefined;
  
  const accessories = [];
  if (message.confidence) {
    accessories.push({
      text: `${Math.round(message.confidence * 100)}%`,
      tooltip: "AI Confidence Level"
    });
  }
  if (message.mode) {
    accessories.push({
      icon: getModeIcon(message.mode),
      tooltip: `${message.mode} synthesis mode`
    });
  }

  return (
    <List.Item
      title={title}
      subtitle={subtitle}
      accessories={accessories}
      icon={{ source: icon, tintColor: isUser ? UI_COLORS.PRIMARY : UI_COLORS.ACCENT }}
      actions={
        <ActionPanel>
          <Action
            title="View Full Message"
            icon={Icon.Eye}
            onAction={() => {
              push(
                <Detail
                  markdown={`# ${title}\n\n${message.content}`}
                  metadata={
                    <Detail.Metadata>
                      <Detail.Metadata.Label title="Time" text={message.timestamp.toLocaleString()} />
                      {message.mode && (
                        <Detail.Metadata.Label title="Mode" text={message.mode} />
                      )}
                      {message.confidence && (
                        <Detail.Metadata.Label 
                          title="Confidence" 
                          text={`${Math.round(message.confidence * 100)}%`} 
                        />
                      )}
                    </Detail.Metadata>
                  }
                  actions={
                    <ActionPanel>
                      {!isUser && (
                        <ActionPanel.Section title="Feedback">
                          <Action
                            title="👍 Helpful"
                            onAction={() => onFeedback(message.id, 'positive')}
                          />
                          <Action
                            title="👎 Not Helpful"
                            onAction={() => onFeedback(message.id, 'negative')}
                          />
                        </ActionPanel.Section>
                      )}
                      <Action
                        title="Reply"
                        icon={Icon.Reply}
                        onAction={() => {
                          push(<MessageForm onSubmit={onReply} currentMode={AISynthesisMode.MYSTICAL} />);
                        }}
                      />
                    </ActionPanel>
                  }
                />
              );
            }}
          />
          {!isUser && (
            <ActionPanel.Section title="Feedback">
              <Action
                title="👍 Helpful"
                onAction={() => onFeedback(message.id, 'positive')}
              />
              <Action
                title="👎 Not Helpful"
                onAction={() => onFeedback(message.id, 'negative')}
              />
            </ActionPanel.Section>
          )}
          <Action
            title="Reply"
            icon={Icon.Reply}
            onAction={() => {
              push(<MessageForm onSubmit={onReply} currentMode={AISynthesisMode.MYSTICAL} />);
            }}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Message composition form
 */
function MessageForm({
  onSubmit,
  currentMode
}: {
  onSubmit: (message: string) => void;
  currentMode: AISynthesisMode;
}) {
  const { pop } = useNavigation();
  const [message, setMessage] = useState("");

  const handleSubmit = useCallback(() => {
    if (message.trim()) {
      onSubmit(message.trim());
      pop();
    }
  }, [message, onSubmit, pop]);

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Send Message"
            icon={Icon.Message}
            onSubmit={handleSubmit}
          />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="message"
        title="Message"
        placeholder={`Ask Ishiki no Ōja for guidance (${currentMode} mode)...`}
        value={message}
        onChange={setMessage}
        autoFocus
      />
      <Form.Description text={`Current synthesis mode: ${currentMode}`} />
    </Form>
  );
}

/**
 * Conversation history view
 */
function ConversationHistoryView({
  history,
  onBack,
  onSelectConversation
}: {
  history: AIMemoryEntry[];
  onBack: () => void;
  onSelectConversation: (memory: AIMemoryEntry) => void;
}) {
  return (
    <List
      navigationTitle="Conversation History"
      actions={
        <ActionPanel>
          <Action
            title="Back to Chat"
            icon={Icon.ArrowLeft}
            onAction={onBack}
          />
        </ActionPanel>
      }
    >
      {history.map((memory) => (
        <List.Item
          key={memory.id}
          title={memory.userQuery.substring(0, 60) + (memory.userQuery.length > 60 ? '...' : '')}
          subtitle={new Date(memory.timestamp).toLocaleDateString()}
          accessories={[
            { text: `${memory.importance}/10`, tooltip: "Importance" },
            ...memory.tags.slice(0, 2).map(tag => ({ tag }))
          ]}
          actions={
            <ActionPanel>
              <Action
                title="Load Conversation"
                icon={Icon.Download}
                onAction={() => onSelectConversation(memory)}
              />
              <Action
                title="Back to Chat"
                icon={Icon.ArrowLeft}
                onAction={onBack}
              />
            </ActionPanel>
          }
        />
      ))}
    </List>
  );
}

/**
 * Get icon for synthesis mode
 */
function getModeIcon(mode: AISynthesisMode): Icon {
  const modeIcons = {
    [AISynthesisMode.INTUITIVE]: Icon.Heart,
    [AISynthesisMode.ANALYTICAL]: Icon.BarChart,
    [AISynthesisMode.MYSTICAL]: Icon.Wand,
    [AISynthesisMode.PRACTICAL]: Icon.Hammer,
    [AISynthesisMode.THERAPEUTIC]: Icon.Heart,
    [AISynthesisMode.PROPHETIC]: Icon.Eye
  };
  
  return modeIcons[mode] || Icon.Wand;
}

export default AdvancedAIChat;