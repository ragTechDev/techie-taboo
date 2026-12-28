import { describe, it, expect } from "vitest";
import { tabooList } from "../data/tabooList";
import { layoutTitle, TITLE_MAX_WIDTH } from "../utils/titleLayout";

// The card font is monospaced: each bold character is about 0.605em wide
const measure = (text: string) => text.length * 0.605;

describe("layoutTitle", () => {
  it("keeps short titles on one large line", () => {
    expect(layoutTitle("Docker", measure)).toMatchObject({
      lines: ["Docker"],
      fontSize: 54,
    });
  });

  it("wraps long two-word titles instead of shrinking them", () => {
    expect(layoutTitle("Algorithmic Accountability", measure).lines).toEqual([
      "Algorithmic",
      "Accountability",
    ]);
  });

  it("keeps every title in the deck readable and clear of the edge", () => {
    const bad = tabooList
      .filter(({ word }) => {
        const { lines, fontSize } = layoutTitle(word, measure);
        const width = Math.max(...lines.map(measure)) * fontSize;
        return width > TITLE_MAX_WIDTH || fontSize < 36;
      })
      .map(({ word }) => word);
    expect(bad).toEqual([]);
  });
});
