import { test, expect } from "@playwright/test";

test("icons keep their size on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/");
  await expect(page.getByTestId("card-output")).toBeVisible();

  // Every svg that is not a generated card preview is an icon.
  const widths = await page.$$eval("svg:not(.card-svg svg)", (icons) =>
    icons.map((icon) => icon.getBoundingClientRect().width),
  );
  expect(widths.length).toBeGreaterThan(0);
  for (const width of widths) expect(width).toBeLessThanOrEqual(40);
});

test("pages use the full width on a desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  for (const path of ["/", "/manufacturer", "/packaging"]) {
    await page.goto(path);
    const width = await page
      .locator("main")
      .evaluate((main) => main.getBoundingClientRect().width);
    expect(width, path).toBeGreaterThan(900);
  }
});

test("Shuffle Cards lines up with the category dropdown", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/");
  const select = await page.getByTestId("category-select").boundingBox();
  const shuffle = await page.getByTestId("generate-button").boundingBox();
  // Side by side on a wide screen: same top and bottom edge.
  expect(shuffle!.x).toBeGreaterThan(select!.x + select!.width);
  expect(shuffle!.y).toBeCloseTo(select!.y, 0);
  expect(shuffle!.y + shuffle!.height).toBeCloseTo(
    select!.y + select!.height,
    0,
  );
});
