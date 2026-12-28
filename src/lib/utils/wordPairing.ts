import type { TabooWord } from "../../types/taboo";

// On so many AI cards that sharing them doesn't make two words similar
const COMMON_TABOOS = new Set(["ai", "model"]);

const normalize = (text: string) => text.toLowerCase();

const titleParts = (text: string) =>
  normalize(text)
    .split(/[^a-z0-9]+/)
    .filter((part) => part.length > 2)
    .map((part) => part.replace(/s$/, ""));

const partsMatch = (a: string, b: string) =>
  a === b || (a.length > 5 && b.includes(a)) || (b.length > 5 && a.includes(b));

/**
 * Whether two words are too alike to share a card: their titles share a word,
 * one is a taboo word of the other, or they have two or more taboos in common.
 */
export function areSimilar(a: TabooWord, b: TabooWord): boolean {
  const aParts = titleParts(a.word);
  const bParts = titleParts(b.word);
  if (aParts.some((x) => bParts.some((y) => partsMatch(x, y)))) return true;

  const aTaboos = a.taboo.map(normalize);
  const bTaboos = b.taboo.map(normalize);
  if (aTaboos.includes(normalize(b.word))) return true;
  if (bTaboos.includes(normalize(a.word))) return true;

  const shared = aTaboos.filter(
    (taboo) => bTaboos.includes(taboo) && !COMMON_TABOOS.has(taboo),
  );
  return shared.length >= 2;
}

/**
 * Pairs words in order, moving a word only when it is too similar to its
 * partner. An odd word at the end is left out.
 */
export function pairWords(words: TabooWord[]): [TabooWord, TabooWord][] {
  const pairs: [TabooWord, TabooWord][] = [];
  for (let i = 0; i + 1 < words.length; i += 2) {
    pairs.push([words[i], words[i + 1]]);
  }

  pairs.forEach((pair, i) => {
    if (!areSimilar(...pair)) return;
    // Try the pairs that follow first, then go back to the start
    for (let step = 1; step < pairs.length; step++) {
      const other = pairs[(i + step) % pairs.length];
      const otherWasSimilar = areSimilar(...other);
      for (const side of [0, 1] as const) {
        const keptWord = other[side === 0 ? 1 : 0];
        if (areSimilar(pair[0], other[side])) continue;
        // Never spoil a good pair to fix this one
        if (areSimilar(pair[1], keptWord) && !otherWasSimilar) continue;
        [pair[1], other[side]] = [other[side], pair[1]];
        return;
      }
    }
  });

  return pairs;
}
