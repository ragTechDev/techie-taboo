import { test, expect } from "@playwright/test";
import {
  chooseOption,
  clickToDownload,
  pngSize,
  readDownload,
} from "./helpers/test-helpers";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("card-output").locator("svg")).toBeVisible();
});

test("shows cards from the chosen category", async ({ page }) => {
  await chooseOption(page, "category-select", "DevOps");

  const card = page.getByTestId("card-output");
  await expect(card).toContainText("Docker");
  await expect(card.locator("image").first()).toHaveAttribute(
    "href",
    /^data:image/,
  );
});

test("makes a custom card with its own taboo words on each half", async ({
  page,
}) => {
  await page.getByText("Custom Card", { exact: true }).click();
  const generate = page.getByRole("button", { name: "Generate Custom Card" });
  await expect(generate).toBeDisabled();

  await page.locator("#topWord").fill("Q&A");
  await page.locator("#topTaboo").fill("Question, Answer, <Ask>");
  await page.locator("#bottomWord").fill("Podcast");
  await page.locator("#bottomTaboo").fill("Audio, Episode");
  await generate.click();

  const top = page.locator("#top-half text");
  const bottom = page.locator("#bottom-half text");
  await expect(top).toHaveText(["Q&A", "Question", "Answer", "<Ask>"]);
  await expect(bottom).toHaveText(["Podcast", "Audio", "Episode"]);
});

test("exports a card at print size", async ({ page }) => {
  await page.getByTestId("export-dropdown").click();
  const download = await clickToDownload(page, "export-png-button");

  expect(download.suggestedFilename()).toBe("taboo-cards.png");
  expect(pngSize(await readDownload(download))).toEqual({
    width: 1906,
    height: 2844,
  });
});
