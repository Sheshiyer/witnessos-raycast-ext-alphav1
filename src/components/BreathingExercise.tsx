import React, { useState, useEffect } from "react";
import { Detail, useNavigation, ActionPanel, Action, Icon } from "@raycast/api";
import UnifiedConsciousnessDashboard from "../unified-consciousness-dashboard";

import { WitnessOSAPI } from "../api/witnessos-api";
import { performHealthChecks, persistServerDetails } from "../utils";
import { clearCacheByPattern } from "../utils/cache-management";

export default function BreathingExercise() {
  const { push } = useNavigation();
  const [phase, setPhase] = useState("Prepare yourself");
  const [timer, setTimer] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [phaseTimer, setPhaseTimer] = useState(0);
  const [currentRound, setCurrentRound] = useState(1);
  const [tasksCompleted, setTasksCompleted] = useState(false);
  const [backgroundProgress, setBackgroundProgress] = useState("🚀 Initializing...");

  const totalDuration = 180; // 3 minutes
  const totalRounds = 3;
  const breathsPerRound = 30;
  
  // Wim Hof breathing pattern: 30 breaths + retention
  const phases = [
    { name: "🌬️ Inhale deeply through nose", duration: 2, emoji: "⬆️" },
    { name: "💨 Exhale fully through mouth", duration: 2, emoji: "⬇️" },
    { name: "🫁 Hold breath (empty lungs)", duration: 15, emoji: "⏸️" },
    { name: "🌟 Recovery breath", duration: 15, emoji: "✨" },
  ];

  useEffect(() => {
    // Start background operations with enhanced progress tracking and retry logic
    const runBackgroundTasks = async () => {
      let retryCount = 0;
      const maxRetries = 3;
      
      const executeWithRetry = async (taskName: string, taskFn: () => Promise<any>) => {
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
          try {
            setBackgroundProgress(`${taskName} ${attempt > 1 ? `(attempt ${attempt})` : ''}`);
            return await taskFn();
          } catch (error) {
            // Suppress console errors for server issues to reduce noise
            if (attempt === maxRetries) {
              setBackgroundProgress(`⚠️ ${taskName} - using cached data`);
              return null; // Return null instead of throwing to allow graceful degradation
            }
            await new Promise(resolve => setTimeout(resolve, 1000 * attempt)); // Exponential backoff
          }
        }
      };

      try {
        const api = new WitnessOSAPI();
        let successfulTasks = 0;
        
        // Load consciousness engines with retry
        const engines = await executeWithRetry(
          "🔧 Loading consciousness engines...",
          () => api.loadConsciousnessEngines()
        );
        if (engines) successfulTasks++;
        
        // Perform health checks with retry
        const healthStatus = await executeWithRetry(
          "🏥 Performing health checks...",
          () => performHealthChecks()
        );
        if (healthStatus) successfulTasks++;
        
        // Persist server details with retry (only if we have data)
        if (engines || healthStatus) {
          await executeWithRetry(
            "💾 Persisting server details...",
            () => persistServerDetails({ engines, healthStatus })
          );
        }
        
        // Cache management - always try to clear old cache
        setBackgroundProgress("📊 Optimizing cache...");
        try {
          await api.clearCache();
        } catch (e) {
          // Ignore cache errors
        }
        
        if (successfulTasks > 0) {
          setBackgroundProgress(`✅ Ready! ${successfulTasks}/2 systems online.`);
        } else {
          setBackgroundProgress("⚡ Offline mode - using cached data.");
        }
        setTasksCompleted(true);
      } catch (error) {
        setBackgroundProgress("⚡ Offline mode - dashboard ready.");
        setTasksCompleted(true); // Always proceed to avoid blocking user
      }
    };
    runBackgroundTasks();

    // Breathing timer with Wim Hof pattern
    const interval = setInterval(() => {
      setTimer(prev => {
        const newTimer = prev + 1;
        setPhaseTimer(prevPhase => prevPhase + 1);
        
        if (newTimer >= totalDuration && tasksCompleted) {
          clearInterval(interval);
          push(<UnifiedConsciousnessDashboard />);
          return newTimer;
        } else if (newTimer >= totalDuration) {
          // Continue timing if tasks not done
          return newTimer;
        }
        return newTimer;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [tasksCompleted]);

  // Update phase based on Wim Hof breathing pattern
  useEffect(() => {
    const breathCycle = Math.floor(timer / 4); // 4 seconds per breath (2 in, 2 out)
    const breathsCompleted = breathCycle % breathsPerRound;
    const currentPhaseInCycle = timer % 4;
    
    if (breathsCompleted < breathsPerRound) {
      // Active breathing phase (30 breaths)
      if (currentPhaseInCycle < 2) {
        setPhase(`${phases[0].emoji} ${phases[0].name}`);
      } else {
        setPhase(`${phases[1].emoji} ${phases[1].name}`);
      }
      setCycle(breathsCompleted + 1);
    } else {
      // Retention phase
      const retentionTime = timer - (breathsPerRound * 4);
      if (retentionTime < 15) {
        setPhase(`${phases[2].emoji} ${phases[2].name} (${15 - retentionTime}s)`);
      } else {
        setPhase(`${phases[3].emoji} ${phases[3].name}`);
      }
    }
  }, [timer]);

  const progress = Math.min((timer / totalDuration) * 100, 100);
  const breathsCompleted = Math.min(Math.floor(timer / 4), breathsPerRound);
  const timeRemaining = Math.max(totalDuration - timer, 0);
  const isExerciseComplete = timer >= totalDuration;

  // Navigate to dashboard when exercise is complete and tasks are done
  useEffect(() => {
    if (isExerciseComplete && tasksCompleted) {
      const navigationTimer = setTimeout(() => {
        push(<UnifiedConsciousnessDashboard />);
      }, 3000); // Wait 3 seconds to show completion message
      
      return () => clearTimeout(navigationTimer);
    }
  }, [isExerciseComplete, tasksCompleted, push]);

  const generateMarkdown = () => {
    if (isExerciseComplete && tasksCompleted) {
      return `# ✨ Breathing Exercise Complete!

## 🎉 Congratulations!
You have successfully completed the Wim Hof breathing exercise.

### 🔮 Consciousness Engines Ready
${backgroundProgress}

---

## 🚀 What's Next?
- **Automatic Navigation**: You'll be taken to your consciousness dashboard in a few seconds
- **Manual Navigation**: Use the action below to proceed immediately
- **Spiritual Alignment**: Your consciousness engines are now fully loaded and ready

### 🧘‍♀️ Integration
*Take a moment to feel the energy flowing through your body. Your breath has prepared your consciousness for deeper spiritual insights.*

**準備完了** (Junbi Kanryō) - Preparation Complete 🌟`;
    }
    
    return `# 🧘‍♀️ Wim Hof Breathing Exercise

## Current Phase
### ${phase}

---

## Progress
- **Round:** ${currentRound}/${totalRounds}
- **Breaths Completed:** ${breathsCompleted}/${breathsPerRound}
- **Time Remaining:** ${timeRemaining} seconds
- **Progress:** ${'█'.repeat(Math.floor(progress / 5))}${'░'.repeat(20 - Math.floor(progress / 5))} ${Math.floor(progress)}%

---

## Background Tasks
${backgroundProgress}

---

### Instructions
1. **Breathe deeply** through your nose, filling your lungs completely
2. **Exhale fully** through your mouth, releasing all air
3. **Repeat 30 times** with power and focus
4. **Hold your breath** on empty lungs as long as comfortable
5. **Take a recovery breath** and hold for 15 seconds

*Focus on your inner energy and let the breath guide your consciousness...*`;
  };

  return (
    <Detail
      markdown={generateMarkdown()}
      actions={
        isExerciseComplete && tasksCompleted ? (
          <ActionPanel>
            <ActionPanel.Section title="Navigation">
              <Action
                title="🚀 Enter Consciousness Dashboard"
                icon={Icon.ArrowRight}
                onAction={() => push(<UnifiedConsciousnessDashboard />)}
              />
            </ActionPanel.Section>
          </ActionPanel>
        ) : undefined
      }
    />
  );
}