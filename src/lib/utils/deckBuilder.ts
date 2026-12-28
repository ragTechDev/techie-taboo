import type { TabooCard, TabooWord } from "../../types/taboo";
import { pairWords } from "./wordPairing";

const CATEGORY_ALIASES: Record<string, string> = {
  "Game Development": "Game Dev",
};

/**
 * Builds the word pairs for an edition from its per-category word counts.
 *
 * Similar words are kept off the same card. A word that sits in two categories (e.g. "Load Balancer") is used once per
 * deck. If a category runs out of unused words, it starts again from the top
 * so the deck still has the number of cards printed on the box.
 */
export function buildDeckPairs(
  editionId: string,
  categoryCounts: Record<string, number>,
  words: TabooWord[],
): TabooCard[] {
  const usedWords = new Set<string>();
  const pairs: TabooCard[] = [];

  for (const [rawCategory, wordCount] of Object.entries(categoryCounts)) {
    const category = CATEGORY_ALIASES[rawCategory] ?? rawCategory;
    const pairTarget = Math.floor(wordCount / 2);
    const pool = words.filter(
      (item) =>
        item.category === category && !usedWords.has(item.word.toLowerCase()),
    );
    if (pool.length === 0) continue;

    const deckWords = Array.from(
      { length: pairTarget * 2 },
      (_, i) => pool[i % pool.length],
    );
    deckWords.forEach((item) => usedWords.add(item.word.toLowerCase()));

    pairWords(deckWords).forEach(([top, bottom], i) => {
      pairs.push({
        id: `${editionId}-${category}-${i + 1}`,
        top,
        bottom,
        createdAt: new Date(),
      });
    });
  }

  return pairs;
}
