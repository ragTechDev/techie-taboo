import { test, expect } from "@playwright/test";
import JSZip from "jszip";
import {
  chooseOption,
  clickToDownload,
  pngSize,
  readDownload,
} from "./helpers/test-helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/packaging");
  await expect(page.getByTestId("packaging-svg")).toContainText(
    "Variety Pack",
    { ignoreCase: true },
  );
});

test("shows the box for the chosen edition", async ({ page }) => {
  await chooseOption(page, "category-select", "Product Pack");
  await page.getByTestId("generate-button").click();
  await expect(page.getByTestId("packaging-svg")).toContainText(
    "Product Pack",
    { ignoreCase: true },
  );
});

test("exports an SVG with its fonts and images built in", async ({ page }) => {
  const download = await clickToDownload(page, "export-svg-button");
  const svg = (await readDownload(download)).toString("utf8");

  expect(svg).toContain("Gaegu");
  expect(svg).toContain("data:image");
});

test("exports the box as PNG, with and without borders", async ({ page }) => {
  // 190.8 x 153.8 mm at 300 DPI
  const expected = { width: 2253, height: 1816 };

  const bordered = await clickToDownload(page, "export-png-button");
  expect(bordered.suggestedFilename()).toBe("VARIETY_PACK-packaging.png");
  expect(pngSize(await readDownload(bordered))).toEqual(expected);

  const plain = await clickToDownload(page, "export-png-no-borders-button");
  expect(plain.suggestedFilename()).toBe(
    "VARIETY_PACK-packaging-no-borders.png",
  );
  expect(pngSize(await readDownload(plain))).toEqual(expected);
});

test("exports all six panels", async ({ page }) => {
  const download = await clickToDownload(page, "export-panels-zip-button");
  const zip = await JSZip.loadAsync(await readDownload(download));
  expect(zip.file(/\.png$/)).toHaveLength(6);
});
