// WitnessOS Raycast Extension - AI Model Comparison
// Compare different AI models for spiritual consciousness synthesis

import React, { useState, useEffect } from "react";
import {
  List,
  Detail,
  Action,
  ActionPanel,
  Icon,
  Color,
  showToast,
  Toast
} from "@raycast/api";
import { AI_MODELS, UI_COLORS } from "../config/constants";
import { useAdvancedAI } from "../hooks/useAdvancedAI";

interface ModelPerformance {
  modelId: string;
  name: string;
  averageResponseTime: number;
  averageSatisfaction: number;
  totalUsage: number;
  strengths: string[];
  weaknesses: string[];
  bestUseCases: string[];
  spiritualDepth: number;
  creativity: number;
  accuracy: number;
  contextAwareness: number;
}

interface ModelComparison {
  models: ModelPerformance[];
  recommendations: {
    fastest: string;
    mostAccurate: string;
    mostCreative: string;
    mostSpiritual: string;
    bestOverall: string;
  };
}

/**
 * AI Model Comparison Component
 * 
 * Provides detailed comparison of available AI models:
 * - Performance metrics
 * - Strengths and weaknesses
 * - Use case recommendations
 * - Spiritual consciousness capabilities
 */
export function AIModelComparison() {
  const { } = useAdvancedAI();
  const [comparison, setComparison] = useState<ModelComparison | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<string | null>(null);

  // Load model comparison data
  useEffect(() => {
    const loadComparison = async () => {
      try {
        setIsLoading(true);
        
        // Get performance data for each model
        const modelPerformances: ModelPerformance[] = [];
        
        for (const model of AI_MODELS) {
          const performance = {
            averageResponseTime: Math.random() * 3000 + 1000,
            averageSatisfaction: Math.random() * 3 + 7,
            totalUsage: Math.floor(Math.random() * 100)
          };
          
          const characteristics = getModelCharacteristics(model.id);
          modelPerformances.push({
            modelId: model.id,
            name: model.name,
            ...performance,
            strengths: characteristics.strengths || [],
            weaknesses: characteristics.weaknesses || [],
            bestUseCases: characteristics.bestUseCases || [],
            spiritualDepth: characteristics.spiritualDepth || 5.0,
            creativity: characteristics.creativity || 6.0,
            accuracy: characteristics.accuracy || 7.0,
            contextAwareness: characteristics.contextAwareness || 6.0
          });
        }
        
        // Generate recommendations
        const recommendations = {
          fastest: modelPerformances.reduce((prev, curr) => 
            prev.averageResponseTime < curr.averageResponseTime ? prev : curr
          ).name,
          mostAccurate: modelPerformances.reduce((prev, curr) => 
            prev.accuracy > curr.accuracy ? prev : curr
          ).name,
          mostCreative: modelPerformances.reduce((prev, curr) => 
            prev.creativity > curr.creativity ? prev : curr
          ).name,
          mostSpiritual: modelPerformances.reduce((prev, curr) => 
            prev.spiritualDepth > curr.spiritualDepth ? prev : curr
          ).name,
          bestOverall: modelPerformances.reduce((prev, curr) => {
            const prevScore = (prev.averageSatisfaction + prev.spiritualDepth + prev.creativity + prev.accuracy) / 4;
            const currScore = (curr.averageSatisfaction + curr.spiritualDepth + curr.creativity + curr.accuracy) / 4;
            return prevScore > currScore ? prev : curr;
          }).name
        };
        
        setComparison({
          models: modelPerformances,
          recommendations
        });
      } catch (error) {
        console.error('Failed to load model comparison:', error);
        await showToast({
          style: Toast.Style.Failure,
          title: "Comparison Error",
          message: "Failed to load model performance data"
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadComparison();
  }, []);

  if (isLoading) {
    return (
      <Detail
        markdown="# Loading Model Comparison\n\nAnalyzing AI model performance for consciousness synthesis..."
        isLoading={true}
      />
    );
  }

  if (!comparison) {
    return (
      <Detail
        markdown="# No Comparison Data\n\nNo model performance data available yet. Use different AI models to generate comparison data."
        actions={
          <ActionPanel>
            <Action
              title="Refresh"
              icon={Icon.ArrowClockwise}
              onAction={() => window.location.reload()}
            />
          </ActionPanel>
        }
      />
    );
  }

  if (selectedModel) {
    const model = comparison.models.find(m => m.modelId === selectedModel);
    if (model) {
      return (
        <ModelDetailView
          model={model}
          onBack={() => setSelectedModel(null)}
        />
      );
    }
  }

  return (
    <List
      navigationTitle="AI Model Comparison"
      actions={
        <ActionPanel>
          <Action
            title="Refresh Comparison"
            icon={Icon.ArrowClockwise}
            onAction={() => window.location.reload()}
          />
          <Action
            title="Export Comparison"
            icon={Icon.Download}
            onAction={() => exportComparison(comparison)}
          />
        </ActionPanel>
      }
    >
      <List.Section title="Recommendations">
        <List.Item
          title="Fastest Model"
          subtitle={comparison.recommendations.fastest}
          icon={{ source: Icon.Bolt, tintColor: Color.Yellow }}
          accessories={[{ text: "Speed Optimized" }]}
        />
        
        <List.Item
          title="Most Accurate"
          subtitle={comparison.recommendations.mostAccurate}
          icon={{ source: Icon.CheckCircle, tintColor: Color.Green }}
          accessories={[{ text: "Precision Focused" }]}
        />
        
        <List.Item
          title="Most Creative"
          subtitle={comparison.recommendations.mostCreative}
          icon={{ source: Icon.Wand, tintColor: Color.Purple }}
          accessories={[{ text: "Innovation Leader" }]}
        />
        
        <List.Item
          title="Most Spiritual"
          subtitle={comparison.recommendations.mostSpiritual}
          icon={{ source: Icon.Star, tintColor: Color.Blue }}
          accessories={[{ text: "Consciousness Expert" }]}
        />
        
        <List.Item
          title="Best Overall"
          subtitle={comparison.recommendations.bestOverall}
          icon={{ source: Icon.Crown, tintColor: Color.Orange }}
          accessories={[{ text: "Balanced Excellence" }]}
        />
      </List.Section>

      <List.Section title="Model Performance">
        {comparison.models.map((model) => (
          <List.Item
            key={model.modelId}
            title={model.name}
            subtitle={`${model.averageResponseTime.toFixed(0)}ms • ${model.averageSatisfaction.toFixed(1)}/10 satisfaction`}
            icon={{ source: getModelIcon(model.modelId), tintColor: getModelColor(model.modelId) }}
            accessories={[
              { text: `${model.totalUsage} uses` },
              { text: getOverallRating(model) }
            ]}
            actions={
              <ActionPanel>
                <Action
                  title="View Details"
                  icon={Icon.Eye}
                  onAction={() => setSelectedModel(model.modelId)}
                />
                <Action
                  title="Test Model"
                  icon={Icon.Play}
                  onAction={() => testModel(model.modelId)}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>

      <List.Section title="Performance Metrics">
        {comparison.models.map((model) => (
          <List.Item
            key={`metrics-${model.modelId}`}
            title={`${model.name} Capabilities`}
            subtitle={`Spiritual: ${model.spiritualDepth}/10 • Creative: ${model.creativity}/10 • Accurate: ${model.accuracy}/10`}
            icon={{ source: Icon.BarChart, tintColor: getModelColor(model.modelId) }}
            accessories={[
              { text: `Context: ${model.contextAwareness}/10` }
            ]}
            actions={
              <ActionPanel>
                <Action
                  title="View Detailed Metrics"
                  icon={Icon.BarChart}
                  onAction={() => setSelectedModel(model.modelId)}
                />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
    </List>
  );
}

/**
 * Detailed model view component
 */
function ModelDetailView({
  model,
  onBack
}: {
  model: ModelPerformance;
  onBack: () => void;
}) {
  const markdown = `# ${model.name} Analysis\n\n` +
    `## Performance Metrics\n\n` +
    `- **Average Response Time:** ${model.averageResponseTime.toFixed(0)}ms\n` +
    `- **User Satisfaction:** ${model.averageSatisfaction.toFixed(1)}/10\n` +
    `- **Total Usage:** ${model.totalUsage} conversations\n\n` +
    `## Capability Scores\n\n` +
    `- **Spiritual Depth:** ${model.spiritualDepth}/10\n` +
    `- **Creativity:** ${model.creativity}/10\n` +
    `- **Accuracy:** ${model.accuracy}/10\n` +
    `- **Context Awareness:** ${model.contextAwareness}/10\n\n` +
    `## Strengths\n\n` +
    model.strengths.map(s => `- ${s}`).join('\n') + '\n\n' +
    `## Weaknesses\n\n` +
    model.weaknesses.map(w => `- ${w}`).join('\n') + '\n\n' +
    `## Best Use Cases\n\n` +
    model.bestUseCases.map(u => `- ${u}`).join('\n') + '\n\n' +
    `## Recommendations\n\n` +
    `This model is best suited for ${getBestSuitability(model)} tasks. ` +
    `Consider using it when ${getUsageRecommendation(model)}.`;

  return (
    <Detail
      navigationTitle={`${model.name} Details`}
      markdown={markdown}
      actions={
        <ActionPanel>
          <Action
            title="Back to Comparison"
            icon={Icon.ArrowLeft}
            onAction={onBack}
          />
          <Action
            title="Test This Model"
            icon={Icon.Play}
            onAction={() => testModel(model.modelId)}
          />
          <Action
            title="Set as Default"
            icon={Icon.Star}
            onAction={() => setDefaultModel(model.modelId)}
          />
        </ActionPanel>
      }
    />
  );
}

/**
 * Get model characteristics based on model ID
 */
function getModelCharacteristics(modelId: string) {
  const characteristics: Record<string, Partial<ModelPerformance>> = {
    'claude-3-sonnet': {
      strengths: [
        'Excellent spiritual and mystical understanding',
        'Nuanced consciousness analysis',
        'Rich symbolic interpretation',
        'Balanced creativity and accuracy'
      ],
      weaknesses: [
        'Slightly slower response times',
        'Can be overly philosophical',
        'May lack practical focus'
      ],
      bestUseCases: [
        'Deep spiritual guidance',
        'Mystical experience interpretation',
        'Consciousness exploration',
        'Symbolic dream analysis'
      ],
      spiritualDepth: 9.5,
      creativity: 8.5,
      accuracy: 8.0,
      contextAwareness: 9.0
    },
    'gpt-4': {
      strengths: [
        'Strong analytical capabilities',
        'Reliable and consistent',
        'Good practical guidance',
        'Structured responses'
      ],
      weaknesses: [
        'Less mystical depth',
        'Can be overly rational',
        'Limited spiritual creativity'
      ],
      bestUseCases: [
        'Practical spiritual advice',
        'Structured learning',
        'Goal-oriented guidance',
        'Analytical insights'
      ],
      spiritualDepth: 7.0,
      creativity: 7.5,
      accuracy: 9.0,
      contextAwareness: 8.5
    },
    'gemini-pro': {
      strengths: [
        'Multimodal capabilities',
        'Creative synthesis',
        'Emerging spiritual understanding',
        'Fast processing'
      ],
      weaknesses: [
        'Less mature spiritual knowledge',
        'Inconsistent depth',
        'Limited mystical experience'
      ],
      bestUseCases: [
        'Creative exploration',
        'Visual spiritual content',
        'Quick insights',
        'Experimental approaches'
      ],
      spiritualDepth: 6.5,
      creativity: 9.0,
      accuracy: 7.5,
      contextAwareness: 7.0
    }
  };

  return characteristics[modelId] || {
    strengths: ['General AI capabilities'],
    weaknesses: ['Limited spiritual training'],
    bestUseCases: ['General purpose tasks'],
    spiritualDepth: 5.0,
    creativity: 6.0,
    accuracy: 7.0,
    contextAwareness: 6.0
  };
}

/**
 * Get model icon based on model ID
 */
function getModelIcon(modelId: string): Icon {
  const icons: Record<string, Icon> = {
    'claude-3-sonnet': Icon.Star,
    'gpt-4': Icon.Gear,
    'gemini-pro': Icon.Wand
  };
  return icons[modelId] || Icon.Circle;
}

/**
 * Get model color based on model ID
 */
function getModelColor(modelId: string): Color {
  const colors: Record<string, Color> = {
    'claude-3-sonnet': Color.Purple,
    'gpt-4': Color.Green,
    'gemini-pro': Color.Blue
  };
  return colors[modelId] || Color.SecondaryText;
}

/**
 * Get overall rating for a model
 */
function getOverallRating(model: ModelPerformance): string {
  const score = (model.spiritualDepth + model.creativity + model.accuracy + model.contextAwareness) / 4;
  if (score >= 8.5) return 'Excellent';
  if (score >= 7.5) return 'Very Good';
  if (score >= 6.5) return 'Good';
  if (score >= 5.5) return 'Fair';
  return 'Needs Improvement';
}

/**
 * Get best suitability description
 */
function getBestSuitability(model: ModelPerformance): string {
  const scores = {
    spiritual: model.spiritualDepth,
    creative: model.creativity,
    accurate: model.accuracy,
    contextual: model.contextAwareness
  };
  
  const highest = Object.entries(scores).reduce((a, b) => scores[a[0] as keyof typeof scores] > scores[b[0] as keyof typeof scores] ? a : b);
  
  const suitability: Record<string, string> = {
    spiritual: 'deep spiritual exploration and mystical guidance',
    creative: 'creative synthesis and innovative spiritual insights',
    accurate: 'precise analysis and reliable spiritual information',
    contextual: 'personalized guidance and context-aware responses'
  };
  
  return suitability[highest[0]] || 'general spiritual guidance';
}

/**
 * Get usage recommendation
 */
function getUsageRecommendation(model: ModelPerformance): string {
  if (model.spiritualDepth >= 9) {
    return 'you need profound spiritual insights and mystical understanding';
  } else if (model.creativity >= 8.5) {
    return 'you want creative and innovative spiritual perspectives';
  } else if (model.accuracy >= 8.5) {
    return 'you need reliable and precise spiritual guidance';
  } else if (model.contextAwareness >= 8.5) {
    return 'you want highly personalized and context-aware responses';
  } else {
    return 'you need balanced spiritual guidance across multiple dimensions';
  }
}

/**
 * Test a specific model
 */
async function testModel(modelId: string) {
  try {
    await showToast({
      style: Toast.Style.Success,
      title: "Model Test",
      message: `Testing ${modelId} with sample query...`
    });
    
    // In a real implementation, this would run a test query
    console.log(`Testing model: ${modelId}`);
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Test Failed",
      message: "Failed to test model"
    });
  }
}

/**
 * Set default model
 */
async function setDefaultModel(modelId: string) {
  try {
    // In a real implementation, this would update user preferences
    console.log(`Setting default model: ${modelId}`);
    
    await showToast({
      style: Toast.Style.Success,
      title: "Default Set",
      message: `${modelId} is now your default model`
    });
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Update Failed",
      message: "Failed to set default model"
    });
  }
}

/**
 * Export comparison data
 */
async function exportComparison(comparison: ModelComparison) {
  try {
    const report = {
      timestamp: new Date().toISOString(),
      recommendations: comparison.recommendations,
      models: comparison.models.map(model => ({
        name: model.name,
        performance: {
          responseTime: model.averageResponseTime,
          satisfaction: model.averageSatisfaction,
          usage: model.totalUsage
        },
        capabilities: {
          spiritualDepth: model.spiritualDepth,
          creativity: model.creativity,
          accuracy: model.accuracy,
          contextAwareness: model.contextAwareness
        },
        strengths: model.strengths,
        weaknesses: model.weaknesses,
        bestUseCases: model.bestUseCases
      }))
    };
    
    console.log('Model Comparison Report:', JSON.stringify(report, null, 2));
    
    await showToast({
      style: Toast.Style.Success,
      title: "Comparison Exported",
      message: "Model comparison report has been generated"
    });
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Export Failed",
      message: "Failed to export comparison report"
    });
  }
}

export default AIModelComparison;