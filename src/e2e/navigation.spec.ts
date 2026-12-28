import { test, expect } from "@playwright/test";

test("menu shows the public pages and a working contact link", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Techie Taboo/);

  await expect(page.getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "https://ragtechdev.com/contact",
  );
  await page.getByRole("link", { name: "Glossary Generator" }).click();
  await expect(
    page.getByRole("heading", { name: "Techie Taboo Glossary" }),
  ).toBeVisible();
});

test("team pages stay out of the menu but open by URL", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "Manufacturer" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Packaging" })).toHaveCount(0);

  await page.goto("/manufacturer");
  await expect(page.getByTestId("download-cards-button")).toBeVisible();
  await page.goto("/packaging");
  await expect(page.getByTestId("packaging-svg")).toBeVisible();
});
