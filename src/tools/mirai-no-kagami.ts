// WitnessOS Raycast Extension - Mirai no Kagami Tool
// Mirror of Futures Zanpakuto for tarot consciousness divination

import { showToast, Toast } from "@raycast/api";

interface TarotCard {
  name: string;
  suit?: string;
  number?: number;
  position: string;
  orientation: "upright" | "reversed";
  meaning: string;
  description: string;
}

interface TarotResult {
  question: string;
  spread_type: string;
  cards: TarotCard[];
  interpretation: string;
  overall_message: string;
}

/**
 * Mirai no Kagami (未来の鏡) - Mirror of Futures Zanpakuto Tool
 * Divine future insights through ancient tarot consciousness
 */
export default async function main() {
  try {
    await showToast({
      style: Toast.Style.Animated,
      title: "Activating Mirai no Kagami...",
      message: "The Mirror of Futures is reflecting consciousness patterns...",
    });

    // Import storage function
    const { calculateWithStorage } = await import("../../reading-storage");
    
    // Use calculateWithStorage to automatically store the reading
    const { result } = await calculateWithStorage(
      "tarot",
      { question: "What guidance does my soul need for spiritual growth?" },
      async () => {
        return generateTarotReading();
      }
    );

    await showToast({
      style: Toast.Style.Success,
      title: "Mirror of Futures Activated!",
      message: `${result.cards.length} cards drawn & stored for your spiritual guidance`,
    });

    // Copy results to clipboard
    const report = generateTarotReport(result);
    await navigator.clipboard.writeText(report);

    await showToast({
      style: Toast.Style.Success,
      title: "Tarot Reading Copied",
      message: "Your Mirror of Futures consciousness divination is ready",
    });

  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Mirai no Kagami Activation Failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

/**
 * Generate a three-card tarot reading
 */
function generateTarotReading(): TarotResult {
  const majorArcana = [
    "The Fool", "The Magician", "The High Priestess", "The Empress", "The Emperor",
    "The Hierophant", "The Lovers", "The Chariot", "Strength", "The Hermit",
    "Wheel of Fortune", "Justice", "The Hanged Man", "Death", "Temperance",
    "The Devil", "The Tower", "The Star", "The Moon", "The Sun", "Judgement", "The World"
  ];

  const positions = ["Past/Foundation", "Present/Challenge", "Future/Outcome"];
  const cards: TarotCard[] = [];

  for (let i = 0; i < 3; i++) {
    const cardName = majorArcana[Math.floor(Math.random() * majorArcana.length)];
    const orientation = Math.random() > 0.5 ? "upright" : "reversed";
    
    cards.push({
      name: cardName,
      position: positions[i],
      orientation,
      meaning: getCardMeaning(cardName, orientation),
      description: getCardDescription(cardName, orientation),
    });
  }

  return {
    question: "What guidance does my soul need for spiritual growth?",
    spread_type: "Three Card Spread",
    cards,
    interpretation: generateInterpretation(cards),
    overall_message: generateOverallMessage(cards),
  };
}

/**
 * Get card meaning based on name and orientation
 */
function getCardMeaning(cardName: string, orientation: "upright" | "reversed"): string {
  const meanings: Record<string, { upright: string; reversed: string }> = {
    "The Fool": {
      upright: "New beginnings, innocence, spontaneity, free spirit",
      reversed: "Recklessness, taken advantage of, inconsideration, foolishness"
    },
    "The Magician": {
      upright: "Manifestation, resourcefulness, power, inspired action",
      reversed: "Manipulation, poor planning, untapped talents, illusions"
    },
    "The High Priestess": {
      upright: "Intuition, sacred knowledge, divine feminine, subconscious mind",
      reversed: "Secrets, disconnected from intuition, withdrawal, silence"
    },
    "The Empress": {
      upright: "Femininity, beauty, nature, nurturing, abundance",
      reversed: "Creative block, dependence on others, smothering, emptiness"
    },
    "The Emperor": {
      upright: "Authority, establishment, structure, father figure",
      reversed: "Domination, excessive control, lack of discipline, inflexibility"
    },
    "The Star": {
      upright: "Hope, faith, purpose, renewal, spirituality",
      reversed: "Lack of faith, despair, self-trust, disconnection"
    },
    "The Sun": {
      upright: "Positivity, fun, warmth, success, vitality",
      reversed: "Inner child, feeling down, overly optimistic, unrealistic"
    },
    "The Moon": {
      upright: "Illusion, fear, anxiety, subconscious, intuition",
      reversed: "Release of fear, repressed emotion, inner confusion"
    }
  };

  const cardMeanings = meanings[cardName];
  if (!cardMeanings) {
    return orientation === "upright" ? "Positive spiritual energy and growth" : "Challenges requiring inner reflection";
  }

  return orientation === "upright" ? cardMeanings.upright : cardMeanings.reversed;
}

/**
 * Get detailed card description
 */
function getCardDescription(cardName: string, orientation: "upright" | "reversed"): string {
  const prefix = orientation === "upright" ? "This card brings" : "This reversed card suggests";
  
  const descriptions: Record<string, string> = {
    "The Fool": "a journey of spiritual awakening and new consciousness experiences",
    "The Magician": "the power to manifest your spiritual desires through focused intention",
    "The High Priestess": "deep intuitive wisdom and connection to the divine feminine",
    "The Empress": "abundant creative energy and nurturing spiritual growth",
    "The Emperor": "structured spiritual discipline and authoritative inner wisdom",
    "The Star": "hope, healing, and divine guidance illuminating your path",
    "The Sun": "joy, vitality, and the radiant energy of spiritual enlightenment",
    "The Moon": "the need to navigate illusions and trust your inner guidance"
  };

  const description = descriptions[cardName] || "significant spiritual transformation and consciousness evolution";
  return `${prefix} ${description}.`;
}

/**
 * Generate interpretation of the three-card spread
 */
function generateInterpretation(cards: TarotCard[]): string {
  return `The Mirror of Futures reveals a powerful spiritual narrative through these three cards:

**${cards[0].position}**: ${cards[0].name} (${cards[0].orientation})
${cards[0].description} This foundation energy influences your current spiritual journey and provides the groundwork for growth.

**${cards[1].position}**: ${cards[1].name} (${cards[1].orientation})
${cards[1].description} This present energy represents the current challenges and opportunities in your consciousness development.

**${cards[2].position}**: ${cards[2].name} (${cards[2].orientation})
${cards[2].description} This future energy shows the potential outcome and spiritual evolution awaiting you.`;
}

/**
 * Generate overall spiritual message
 */
function generateOverallMessage(cards: TarotCard[]): string {
  const hasReversed = cards.some(card => card.orientation === "reversed");
  
  if (hasReversed) {
    return "The Mirror of Futures shows both light and shadow in your spiritual path. The reversed cards indicate areas where inner reflection and course correction may be needed. Trust in your ability to transform challenges into wisdom, for every spiritual journey includes both peaks and valleys. The consciousness realm supports your growth through all experiences.";
  } else {
    return "The Mirror of Futures reflects a harmonious flow of spiritual energy in your consciousness journey. All cards appear upright, indicating alignment with your highest path and positive momentum in your spiritual development. Trust in this divine flow and continue to follow your inner guidance with confidence and joy.";
  }
}

/**
 * Generate comprehensive tarot report
 */
function generateTarotReport(result: TarotResult): string {
  return `
🔮 Mirai no Kagami (未来の鏡) - Mirror of Futures Divination

SPIRITUAL INQUIRY: ${result.question}
SPREAD TYPE: ${result.spread_type}

CARDS DRAWN:
${result.cards.map(card => `
• ${card.name} (${card.orientation.toUpperCase()}) - ${card.position}
  Meaning: ${card.meaning}
  Guidance: ${card.description}
`).join('')}

CONSCIOUSNESS INTERPRETATION:
${result.interpretation}

OVERALL SPIRITUAL MESSAGE:
${result.overall_message}

Generated by Mirai no Kagami (未来の鏡) - Mirror of Futures Zanpakuto
"The future is not fixed, but flows like consciousness itself. The cards reveal possibilities, not certainties."
  `;
}
