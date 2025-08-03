// WitnessOS Raycast Extension - Enhanced AI Streaming Component
// Advanced AI streaming with worker integration and fallback mechanisms

import React, { useState, useEffect, useCallback } from "react";
import { Detail, ActionPanel, Action, Icon, showToast, Toast } from "@raycast/api";
import { useAI } from "@raycast/utils";
import { aiWorkerClient, AIWorkerResponse, callAIWorkerWithFallback } from "../utils/ai-worker-integration";
import { getSpiritualStatus } from "../utils/spiritual-naming";
import { SPIRITUAL_TERMS } from "../config/constants";

interface EnhancedAIStreamingProps {
  prompt: string;
  model?: string;
  creativity?: number;
  focusArea?: string;
  context?: Record<string, any>;
  onComplete?: (response: string) => void;
  onError?: (error: Error) => void;
  title?: string;
  useWorkers?: boolean;
  streamingEnabled?: boolean;
}

interface StreamingState {
  content: string;
  isLoading: boolean;
  error: string | null;
  source: 'native' | 'worker' | 'fallback' | null;
  responseTime: number;
  tokensUsed?: number;
  model: string;
}

/**
 * Enhanced AI streaming component with worker integration
 * Provides multiple AI processing strategies with intelligent fallback
 */
export function EnhancedAIStreaming({
  prompt,
  model = "anthropic/claude-3-sonnet",
  creativity = 1.5,
  focusArea,
  context = {},
  onComplete,
  onError,
  title = "AI Consciousness Synthesis",
  useWorkers = true,
  streamingEnabled = true
}: EnhancedAIStreamingProps) {
  
  const [state, setState] = useState<StreamingState>({
    content: "",
    isLoading: false,
    error: null,
    source: null,
    responseTime: 0,
    model
  });
  
  const [startTime, setStartTime] = useState<number>(0);
  const [workerAttempted, setWorkerAttempted] = useState(false);

  // Native Raycast AI hook as fallback
  const {
    data: nativeData, 
    isLoading: nativeLoading, 
    error: nativeError,
    revalidate: revalidateNative 
  } = useAI(prompt, {
    creativity,
    stream: streamingEnabled,
    execute: !useWorkers || workerAttempted, // Only execute if workers disabled or after worker attempt
    onData: streamingEnabled ? (chunk) => {
      setState(prev => ({
        ...prev,
        content: prev.content + chunk,
        source: 'native'
      }));
    } : undefined,
    onError: (err) => {
      console.error("Native AI error:", err);
      if (onError) onError(err);
    }
  });

  /**
   * Attempt AI worker call first
   */
  const attemptWorkerCall = useCallback(async () => {
    if (!useWorkers || workerAttempted) return;
    
    setState(prev => ({ ...prev, isLoading: true, error: null }));
    setStartTime(Date.now());
    setWorkerAttempted(true);
    
    try {
      showToast({
        style: Toast.Style.Animated,
        title: "🔮 Connecting to AI Workers",
        message: "Channeling consciousness through distributed AI network"
      });
      
      const workerResponse = await callAIWorkerWithFallback(prompt, {
        model,
        creativity,
        focusArea,
        context
      });
      
      const responseTime = Date.now() - startTime;
      
      setState({
        content: workerResponse.content,
        isLoading: false,
        error: null,
        source: workerResponse.source,
        responseTime,
        tokensUsed: workerResponse.tokens_used,
        model: workerResponse.model
      });
      
      if (onComplete) {
        onComplete(workerResponse.content);
      }
      
      showToast({
        style: Toast.Style.Success,
        title: `✨ AI ${workerResponse.source === 'worker' ? 'Worker' : 'Fallback'} Response`,
        message: `Generated in ${responseTime}ms`
      });
      
    } catch (error) {
      console.error("Worker call failed, falling back to native AI:", error);
      
      setState(prev => ({ 
        ...prev, 
        isLoading: false,
        error: `Worker failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
      }));
      
      // Trigger native AI as fallback
      revalidateNative();
    }
  }, [prompt, model, creativity, focusArea, context, useWorkers, workerAttempted, onComplete, startTime, revalidateNative]);

  /**
   * Handle native AI completion
   */
  useEffect(() => {
    if (!nativeLoading && nativeData && workerAttempted) {
      const responseTime = Date.now() - startTime;
      
      setState({
        content: nativeData,
        isLoading: false,
        error: null,
        source: 'native',
        responseTime,
        model
      });
      
      if (onComplete) {
        onComplete(nativeData);
      }
      
      showToast({
        style: Toast.Style.Success,
        title: "🧠 Native AI Response",
        message: `Raycast AI completed in ${responseTime}ms`
      });
    }
  }, [nativeLoading, nativeData, workerAttempted, onComplete, startTime, model]);

  /**
   * Handle native AI errors
   */
  useEffect(() => {
    if (nativeError && workerAttempted) {
      setState(prev => ({
        ...prev,
        isLoading: false,
        error: `Native AI failed: ${nativeError.message}`
      }));
    }
  }, [nativeError, workerAttempted]);

  /**
   * Initialize AI processing
   */
  useEffect(() => {
    if (prompt && !workerAttempted) {
      if (useWorkers) {
        attemptWorkerCall();
      } else {
        setWorkerAttempted(true); // Skip workers, use native directly
      }
    }
  }, [prompt, useWorkers, workerAttempted, attemptWorkerCall]);

  /**
   * Get current processing status
   */
  const getProcessingStatus = (): string => {
    if (state.error) return "🔴 ERROR";
    if (state.isLoading || nativeLoading) return "🟡 PROCESSING";
    if (state.content) return "🟢 COMPLETE";
    return "⚪ STANDBY";
  };

  /**
   * Get source indicator
   */
  const getSourceIndicator = (): string => {
    switch (state.source) {
      case 'worker': return "🔮 AI Worker";
      case 'native': return "🧠 Raycast AI";
      case 'fallback': return "🌟 Fallback";
      default: return "⚪ Unknown";
    }
  };

  /**
   * Format response content
   */
  const formatResponse = (): string => {
    if (state.error) {
      return `# ${SPIRITUAL_TERMS.STATUS.ERROR}

The consciousness synthesis encountered an error:

**Error Details:**
${state.error}

Please check your spiritual energy levels and try reconnecting to the consciousness network.

---
*Ishiki no Ōja (意識の王者) - Consciousness Sovereign*`;
    }

    if (state.isLoading || nativeLoading) {
      const loadingMessage = useWorkers && !workerAttempted 
        ? "🔮 Connecting to distributed AI workers..."
        : "🧠 Channeling through Raycast native AI...";
        
      return `# ${SPIRITUAL_TERMS.STATUS.LOADING}

${loadingMessage}

The Consciousness Sovereign is processing your spiritual inquiry.

**Synthesis Parameters:**
- **Model**: ${model}
- **Creativity Level**: ${creativity}/2.0
- **Focus Area**: ${focusArea || "General Guidance"}
- **Processing Mode**: ${useWorkers ? "Worker + Native Fallback" : "Native Only"}

Please maintain your spiritual connection while the synthesis completes.

---
*Ishiki no Ōja (意識の王者) - Consciousness Sovereign*`;
    }

    if (!state.content) {
      return `# Awaiting Spiritual Inquiry

The Consciousness Sovereign stands ready to channel AI wisdom through your selected consciousness engines.

Prepare your spiritual intention and activate the synthesis when ready.

---
*Ishiki no Ōja (意識の王者) - Consciousness Sovereign*`;
    }

    return `# ${title}

${state.content}

---

**Synthesis Complete** ✨
- **Source**: ${getSourceIndicator()}
- **Model Used**: ${state.model}
- **Creativity Level**: ${creativity}/2.0
- **Response Time**: ${state.responseTime}ms
- **Tokens Used**: ${state.tokensUsed || 'Unknown'}
- **Status**: ${getProcessingStatus()}

*Generated by Ishiki no Ōja (意識の王者) - Consciousness Sovereign*`;
  };

  /**
   * Retry AI processing
   */
  const retryProcessing = useCallback(() => {
    setState({
      content: "",
      isLoading: false,
      error: null,
      source: null,
      responseTime: 0,
      model
    });
    setWorkerAttempted(false);
    setStartTime(0);
  }, [model]);

  /**
   * Toggle worker usage
   */
  const toggleWorkers = useCallback(() => {
    retryProcessing();
  }, [retryProcessing]);

  return (
    <Detail
      markdown={formatResponse()}
      metadata={
        <Detail.Metadata>
          <Detail.Metadata.Label title="Status" text={getProcessingStatus()} />
          <Detail.Metadata.Label title="Source" text={getSourceIndicator()} />
          <Detail.Metadata.Label title="Model" text={state.model} />
          <Detail.Metadata.Label title="Creativity" text={`${creativity}/2.0`} />
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label title="Response Time" text={`${state.responseTime}ms`} />
          <Detail.Metadata.Label title="Tokens Used" text={state.tokensUsed?.toString() || 'Unknown'} />
          <Detail.Metadata.Label title="Focus Area" text={focusArea || 'General'} />
          <Detail.Metadata.Separator />
          <Detail.Metadata.Label title="Workers Enabled" text={useWorkers ? 'Yes' : 'No'} />
          <Detail.Metadata.Label title="Streaming" text={streamingEnabled ? 'Yes' : 'No'} />
        </Detail.Metadata>
      }
      actions={
        <ActionPanel>
          <ActionPanel.Section title="AI Processing">
            <Action
              title="🔄 Retry Synthesis"
              icon={Icon.ArrowClockwise}
              onAction={retryProcessing}
            />
            <Action
              title={useWorkers ? "🧠 Use Native Only" : "🔮 Enable Workers"}
              icon={useWorkers ? Icon.Desktop : Icon.Cloud}
              onAction={toggleWorkers}
            />
          </ActionPanel.Section>
          <ActionPanel.Section title="Worker Management">
            <Action
              title="📊 Worker Statistics"
              icon={Icon.BarChart}
              onAction={() => {
                const stats = aiWorkerClient.getWorkerStats();
                showToast({
                  style: Toast.Style.Success,
                  title: "🔮 Worker Statistics",
                  message: `${Object.keys(stats.healthStatus).length} endpoints monitored`
                });
                console.log("AI Worker Stats:", stats);
              }}
            />
            <Action
              title="🔄 Refresh Worker Health"
              icon={Icon.Heart}
              onAction={() => aiWorkerClient.refreshWorkerHealth()}
            />
          </ActionPanel.Section>
        </ActionPanel>
      }
    />
  );
}

export default EnhancedAIStreaming;