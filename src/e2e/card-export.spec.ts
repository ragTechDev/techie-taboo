import { test, expect } from "@playwright/test";
import JSZip from "jszip";
import { readFile } from "fs/promises";

test("Variety Pack downloads 108 cards at print size", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/manufacturer");

  const downloadPromise = page.waitForEvent("download", { timeout: 110_000 });
  await page.getByTestId("download-cards-button").click();
  const download = await downloadPromise;

  const zip = await JSZip.loadAsync(await readFile(await download.path()));
  const cards = zip.file(/\.png$/);
  expect(cards).toHaveLength(108);

  for (const card of cards) {
    // PNG width and height are stored at bytes 16 and 20
    const png = await card.async("nodebuffer");
    expect(
      { width: png.readUInt32BE(16), height: png.readUInt32BE(20) },
      card.name,
    ).toEqual({ width: 1906, height: 2844 });
  }
});
