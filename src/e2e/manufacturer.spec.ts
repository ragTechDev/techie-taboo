import { test, expect } from "@playwright/test";
import JSZip from "jszip";
import {
  chooseOption,
  clickToDownload,
  pngSize,
  readDownload,
} from "./helpers/test-helpers";

// Building a full deck takes a while
test.setTimeout(120_000);

test.beforeEach(async ({ page }) => {
  await page.goto("/manufacturer");
});

for (const [edition, cardCount] of [
  ["Variety Pack", 108],
  ["Software Interview Prep", 108],
  ["Product Pack", 52],
] as const) {
  test(`${edition} downloads ${cardCount} cards at print size`, async ({
    page,
  }) => {
    await chooseOption(page, "edition-select", edition);
    const download = await clickToDownload(page, "download-cards-button");

    const zip = await JSZip.loadAsync(await readDownload(download));
    const cards = zip.file(/\.png$/);
    expect(cards).toHaveLength(cardCount);
    for (const card of cards) {
      expect(pngSize(await card.async("nodebuffer")), card.name).toEqual({
        width: 1906,
        height: 2844,
      });
    }
  });
}

test("downloads the box lid and bottom", async ({ page }) => {
  for (const testId of [
    "download-packaging-whole-button",
    "download-box-bottom-button",
  ]) {
    const png = await readDownload(await clickToDownload(page, testId));
    expect(pngSize(png).width).toBeGreaterThan(1500);
    await expect(page.getByTestId(testId)).toBeEnabled();
  }
});
