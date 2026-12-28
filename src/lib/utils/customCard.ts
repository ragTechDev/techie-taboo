import type { CustomCard, TabooWord } from "../../types/taboo";

const MAX_TABOO_WORDS = 5;

const parseTaboo = (text: string) =>
  text
    .split(/[,\n]/)
    .map((word) => word.trim())
    .filter(Boolean);

/** What still needs fixing before the card can be made, or null if ready. */
export function getCustomCardError(card: CustomCard): string | null {
  if (!card.topWord.trim() || !card.bottomWord.trim()) {
    return "Add a word for each half.";
  }
  const counts = [card.topTaboo, card.bottomTaboo].map(
    (text) => parseTaboo(text).length,
  );
  if (counts.some((count) => count === 0)) {
    return "Add at least one taboo word for each half.";
  }
  if (counts.some((count) => count > MAX_TABOO_WORDS)) {
    return `Use up to ${MAX_TABOO_WORDS} taboo words for each half.`;
  }
  return null;
}

export function parseCustomCard(
  card: CustomCard,
  category: string,
): [TabooWord, TabooWord] {
  const toWord = (word: string, taboo: string): TabooWord => ({
    index: -1,
    word: word.trim(),
    taboo: parseTaboo(taboo),
    explanation: "",
    category,
  });
  return [
    toWord(card.topWord, card.topTaboo),
    toWord(card.bottomWord, card.bottomTaboo),
  ];
}
