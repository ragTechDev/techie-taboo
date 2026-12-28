import type { Download, Page } from "@playwright/test";
import { readFile } from "fs/promises";

/** Picks an option from a dropdown, found by its trigger's test ID. */
export async function chooseOption(page: Page, testId: string, option: string) {
  await page.getByTestId(testId).click();
  await page
    .getByRole("option", { name: option, exact: true })
    .or(page.getByRole("menuitem", { name: option, exact: true }))
    .click();
}

/** Clicks something that starts a download, and returns the file. */
export async function clickToDownload(page: Page, testId: string) {
  const downloadPromise = page.waitForEvent("download", { timeout: 110_000 });
  await page.getByTestId(testId).click();
  return downloadPromise;
}

export async function readDownload(download: Download): Promise<Buffer> {
  return readFile(await download.path());
}

/** A PNG stores its width and height at bytes 16 and 20. */
export function pngSize(png: Buffer) {
  return { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
}
