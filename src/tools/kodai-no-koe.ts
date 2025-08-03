// WitnessOS Raycast Extension - Kodai no Koe Tool
// Ancient Voice Zanpakuto for I-Ching consciousness wisdom

import { showToast, Toast } from "@raycast/api";

interface IChingResult {
  hexagram_number: number;
  hexagram_name: string;
  chinese_name: string;
  trigrams: {
    upper: string;
    lower: string;
  };
  interpretation: string;
  changing_lines?: number[];
  advice: string;
}

/**
 * Kodai no Koe (古代の声) - Ancient Voice Zanpakuto Tool
 * Channel ancient Chinese oracle wisdom through I-Ching consciousness
 */
export default async function main() {
  try {
    await showToast({
      style: Toast.Style.Animated,
      title: "Activating Kodai no Koe...",
      message: "The Ancient Voice is channeling oracle wisdom...",
    });

    // Import storage function
    const { calculateWithStorage } = await import("../../reading-storage");
    
    // Use calculateWithStorage to automatically store the reading
    const { result } = await calculateWithStorage(
      "iching",
      { question: "What wisdom does the ancient oracle offer for my path?" },
      async () => {
        return generateIChingReading();
      }
    );

    await showToast({
      style: Toast.Style.Success,
      title: "Ancient Voice Activated!",
      message: `Hexagram ${result.hexagram_number}: ${result.hexagram_name} revealed & stored`,
    });

    // Copy results to clipboard
    const report = generateIChingReport(result);
    await navigator.clipboard.writeText(report);

    await showToast({
      style: Toast.Style.Success,
      title: "I-Ching Reading Copied",
      message: "Your Ancient Voice oracle wisdom is ready",
    });

  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Kodai no Koe Activation Failed",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

/**
 * Generate I-Ching hexagram reading
 */
function generateIChingReading(): IChingResult {
  const hexagrams = [
    { number: 1, name: "The Creative", chinese: "乾 (Qián)", upper: "Heaven", lower: "Heaven" },
    { number: 2, name: "The Receptive", chinese: "坤 (Kūn)", upper: "Earth", lower: "Earth" },
    { number: 3, name: "Difficulty at the Beginning", chinese: "屯 (Zhūn)", upper: "Water", lower: "Thunder" },
    { number: 4, name: "Youthful Folly", chinese: "蒙 (Méng)", upper: "Mountain", lower: "Water" },
    { number: 5, name: "Waiting", chinese: "需 (Xū)", upper: "Water", lower: "Heaven" },
    { number: 6, name: "Conflict", chinese: "訟 (Sòng)", upper: "Heaven", lower: "Water" },
    { number: 7, name: "The Army", chinese: "師 (Shī)", upper: "Earth", lower: "Water" },
    { number: 8, name: "Holding Together", chinese: "比 (Bǐ)", upper: "Water", lower: "Earth" },
    { number: 9, name: "Small Taming", chinese: "小畜 (Xiǎo Xù)", upper: "Wind", lower: "Heaven" },
    { number: 10, name: "Treading", chinese: "履 (Lǚ)", upper: "Heaven", lower: "Lake" },
    { number: 11, name: "Peace", chinese: "泰 (Tài)", upper: "Earth", lower: "Heaven" },
    { number: 12, name: "Standstill", chinese: "否 (Pǐ)", upper: "Heaven", lower: "Earth" },
    { number: 13, name: "Fellowship", chinese: "同人 (Tóng Rén)", upper: "Heaven", lower: "Fire" },
    { number: 14, name: "Great Possession", chinese: "大有 (Dà Yǒu)", upper: "Fire", lower: "Heaven" },
    { number: 15, name: "Modesty", chinese: "謙 (Qiān)", upper: "Earth", lower: "Mountain" },
    { number: 16, name: "Enthusiasm", chinese: "豫 (Yù)", upper: "Thunder", lower: "Earth" },
    { number: 17, name: "Following", chinese: "隨 (Suí)", upper: "Lake", lower: "Thunder" },
    { number: 18, name: "Work on the Decayed", chinese: "蠱 (Gǔ)", upper: "Mountain", lower: "Wind" },
    { number: 19, name: "Approach", chinese: "臨 (Lín)", upper: "Earth", lower: "Lake" },
    { number: 20, name: "Contemplation", chinese: "觀 (Guān)", upper: "Wind", lower: "Earth" },
    { number: 21, name: "Biting Through", chinese: "噬嗑 (Shì Kè)", upper: "Fire", lower: "Thunder" },
    { number: 22, name: "Grace", chinese: "賁 (Bì)", upper: "Mountain", lower: "Fire" },
    { number: 23, name: "Splitting Apart", chinese: "剝 (Bō)", upper: "Mountain", lower: "Earth" },
    { number: 24, name: "Return", chinese: "復 (Fù)", upper: "Earth", lower: "Thunder" },
    { number: 25, name: "Innocence", chinese: "無妄 (Wú Wàng)", upper: "Heaven", lower: "Thunder" },
    { number: 26, name: "Great Taming", chinese: "大畜 (Dà Xù)", upper: "Mountain", lower: "Heaven" },
    { number: 27, name: "Nourishment", chinese: "頤 (Yí)", upper: "Mountain", lower: "Thunder" },
    { number: 28, name: "Great Excess", chinese: "大過 (Dà Guò)", upper: "Lake", lower: "Wind" },
    { number: 29, name: "The Abysmal", chinese: "坎 (Kǎn)", upper: "Water", lower: "Water" },
    { number: 30, name: "The Clinging", chinese: "離 (Lí)", upper: "Fire", lower: "Fire" },
  ];

  const selectedHexagram = hexagrams[Math.floor(Math.random() * hexagrams.length)];
  
  return {
    hexagram_number: selectedHexagram.number,
    hexagram_name: selectedHexagram.name,
    chinese_name: selectedHexagram.chinese,
    trigrams: {
      upper: selectedHexagram.upper,
      lower: selectedHexagram.lower,
    },
    interpretation: getHexagramInterpretation(selectedHexagram.number, selectedHexagram.name),
    advice: getHexagramAdvice(selectedHexagram.number, selectedHexagram.name),
  };
}

/**
 * Get hexagram interpretation
 */
function getHexagramInterpretation(number: number, name: string): string {
  const interpretations: Record<number, string> = {
    1: "The Creative represents pure yang energy and the power of heaven. This hexagram speaks of leadership, creativity, and the divine masculine principle. You are in a position of strength and should act with confidence and integrity.",
    2: "The Receptive embodies pure yin energy and the nurturing power of earth. This hexagram counsels patience, receptivity, and the divine feminine principle. Success comes through yielding and supporting others.",
    11: "Peace indicates a time of harmony and balance. Heaven and earth are in perfect alignment, creating conditions for growth and prosperity. This is an auspicious time for new ventures and relationships.",
    12: "Standstill suggests a period of stagnation or blockage. The natural flow of energy is disrupted, requiring patience and inner cultivation. This is a time for reflection rather than action.",
    15: "Modesty teaches the virtue of humility and self-restraint. True strength lies not in display but in quiet confidence. By remaining humble, you attract the support of others and avoid unnecessary conflicts.",
    16: "Enthusiasm speaks of joyful energy and natural leadership. When you align with your authentic passion, others are naturally drawn to follow. This is a time for inspiring action and positive momentum.",
    20: "Contemplation encourages deep reflection and spiritual insight. Like a tower offering a wide view, this hexagram suggests stepping back to gain perspective on your life's direction and meaning.",
    24: "Return marks the turning point after a period of decline. The light begins to return after the darkest moment. This hexagram promises renewal, recovery, and the restoration of positive energy.",
    25: "Innocence represents natural spontaneity and authentic action. When you act from your true nature without artifice or manipulation, you align with the Tao and attract beneficial outcomes.",
    29: "The Abysmal warns of danger and difficulty. Like water flowing through a gorge, you must navigate carefully through challenging circumstances. Maintain your integrity and seek the safest path forward.",
  };

  return interpretations[number] || `Hexagram ${number} (${name}) brings important spiritual guidance about your current life situation. The Ancient Voice speaks of transformation, wisdom, and the natural flow of consciousness through life's cycles.`;
}

/**
 * Get hexagram advice
 */
function getHexagramAdvice(number: number, name: string): string {
  const advice: Record<number, string> = {
    1: "Act with confidence and integrity. Your creative power is at its peak. Lead by example and inspire others through your authentic expression.",
    2: "Practice patience and receptivity. Support others and allow situations to unfold naturally. Your strength lies in yielding and nurturing.",
    11: "Take advantage of this harmonious time. Start new projects, strengthen relationships, and move forward with confidence. The universe supports your endeavors.",
    12: "Wait patiently for conditions to improve. Use this time for inner development and preparation. Avoid forcing situations that are not ready to change.",
    15: "Remain humble and modest in your achievements. True greatness comes from serving others and staying grounded in your values.",
    16: "Follow your authentic enthusiasm and inspire others. Your natural joy and passion are your greatest assets. Lead with heart and vision.",
    20: "Step back and gain perspective. Meditate on your life's direction and seek deeper understanding. Wisdom comes through contemplation.",
    24: "Embrace the returning light and positive energy. This is a time of renewal and fresh beginnings. Trust in the natural cycles of life.",
    25: "Act from your authentic nature without pretense. Trust your instincts and maintain your innocence. Spontaneous action brings the best results.",
    29: "Navigate carefully through current challenges. Stay true to your principles and seek the safest path. Danger can be overcome with wisdom and caution.",
  };

  return advice[number] || `The Ancient Voice counsels patience, wisdom, and alignment with natural principles. Trust in the flow of consciousness and act with integrity in all situations.`;
}

/**
 * Generate comprehensive I-Ching report
 */
function generateIChingReport(result: IChingResult): string {
  return `
☯️ Kodai no Koe (古代の声) - Ancient Voice Wisdom

HEXAGRAM: ${result.hexagram_number} - ${result.hexagram_name}
CHINESE NAME: ${result.chinese_name}

TRIGRAM COMPOSITION:
• Upper Trigram: ${result.trigrams.upper}
• Lower Trigram: ${result.trigrams.lower}

CONSCIOUSNESS INTERPRETATION:
${result.interpretation}

ANCIENT WISDOM GUIDANCE:
${result.advice}

SPIRITUAL REFLECTION:
The Ancient Voice has spoken through the sacred hexagram, revealing the current pattern of consciousness energy in your life. The I-Ching teaches that all situations are temporary and part of the eternal flow of yin and yang. 

By understanding these cosmic principles, you can align your actions with the natural order and navigate life's challenges with wisdom and grace. The hexagram serves as a mirror for your inner state and a guide for conscious action.

Generated by Kodai no Koe (古代の声) - Ancient Voice Zanpakuto
"The ancient wisdom flows through consciousness like water through stone, shaping all it touches."
  `;
}
