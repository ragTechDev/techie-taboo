import { describe, it, expect } from "vitest";
import { getCustomCardError, parseCustomCard } from "../utils/customCard";

const card = {
  topWord: " React ",
  topTaboo: "State, Hooks,, Props ",
  bottomWord: "Docker",
  bottomTaboo: "Container\nWhale",
};

describe("custom card", () => {
  it("gives each half its own word and taboo words", () => {
    const [top, bottom] = parseCustomCard(card, "General");
    expect(top).toMatchObject({
      word: "React",
      taboo: ["State", "Hooks", "Props"],
    });
    expect(bottom).toMatchObject({
      word: "Docker",
      taboo: ["Container", "Whale"],
    });
  });

  it("explains what is missing", () => {
    expect(getCustomCardError(card)).toBeNull();
    expect(getCustomCardError({ ...card, topWord: " " })).toMatch(/word/);
    expect(getCustomCardError({ ...card, bottomTaboo: "," })).toMatch(
      /at least one/,
    );
    expect(getCustomCardError({ ...card, topTaboo: "a,b,c,d,e,f" })).toMatch(
      /up to 5/,
    );
  });
});
