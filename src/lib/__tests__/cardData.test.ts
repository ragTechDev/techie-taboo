import { describe, it, expect } from "vitest";
import { tabooList } from "../data/tabooList";
import { PACKAGING_EDITIONS } from "../constants/editions";
import { buildDeckPairs } from "../utils/deckBuilder";
import { areSimilar } from "../utils/wordPairing";

const toWords = (text: string) =>
  text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((part) => part.length > 2);

describe("card data", () => {
  it("gives every word five different taboo words", () => {
    const bad = tabooList
      .filter(
        (card) =>
          card.taboo.length !== 5 ||
          new Set(card.taboo.map((t: string) => t.toLowerCase())).size !== 5,
      )
      .map((card) => card.word);
    expect(bad).toEqual([]);
  });

  it("never bans part of the answer itself", () => {
    const bad = tabooList
      .filter((card) => {
        const answer = toWords(card.word);
        return card.taboo.some((t: string) =>
          toWords(t).some((part) => answer.includes(part)),
        );
      })
      .map((card) => card.word);
    expect(bad).toEqual([]);
  });

  // The box rules already ban acronyms, so listing one wastes a slot
  it("never lists the answer's own acronym", () => {
    const bad = tabooList
      .filter((card) => {
        const parts = card.word.split(/[\s-]+/);
        const acronyms = [parts, parts.filter((p: string) => /^[A-Z]/.test(p))]
          .map((list) => list.map((p: string) => p[0]).join(""))
          .filter((acronym) => acronym.length > 1)
          .map((acronym) => acronym.toLowerCase());
        return card.taboo.some((t: string) =>
          acronyms.includes(t.toLowerCase()),
        );
      })
      .map((card) => card.word);
    expect(bad).toEqual([]);
  });
});

describe.each(Object.entries(PACKAGING_EDITIONS))(
  "%s deck",
  (editionId, edition) => {
    const counts: Record<string, number> = edition.categoryCounts;
    const deck = buildDeckPairs(editionId, counts, tabooList);

    it("has the number of words promised on the box", () => {
      const promised = Object.values(counts).reduce((sum, n) => sum + n, 0);
      expect(deck.length * 2).toBe(promised);
    });

    it("keeps similar words off the same card", () => {
      const bad = deck
        .filter((c) => areSimilar(c.top, c.bottom))
        .map((c) => `${c.top.word} / ${c.bottom.word}`);
      expect(bad).toEqual([]);
    });

    it("never repeats a word", () => {
      const words = deck.flatMap((c) => [c.top.word, c.bottom.word]);
      const repeats = words.filter((w, i) => words.indexOf(w) !== i);
      expect(repeats).toEqual([]);
    });
  },
);
