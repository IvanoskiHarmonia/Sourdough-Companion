import { expect, test } from "@playwright/test";

test("step help supports hover, tap, keyboard and outside dismissal", async ({
  page,
  isMobile,
}) => {
  await page.goto("/#recipe");
  const bulk = page.getByRole("button", { name: "Bulk fermentation help" });
  const shape = page.getByRole("button", { name: "Shaping help", exact: true });
  await expect(bulk).toHaveCount(1);
  await expect(shape).toHaveCount(1);
  const panel = page.getByRole("dialog");
  if (!isMobile) {
    await bulk.hover();
    await expect(panel).toContainText("Where should I leave my dough?");
    await page.mouse.move(0, 0);
    await expect(panel).toBeHidden();
  }
  await bulk.scrollIntoViewIfNeeded();
  if (isMobile) await bulk.tap();
  else await bulk.click();
  await expect(bulk).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toContainText("NOT in the fridge");
  await expect(panel).toContainText("30–50%");
  await expect(panel).toContainText("Don’t wait for it to double");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(bulk).toBeFocused();
  await bulk.press("Enter");
  await expect(panel).toBeVisible();
  await page.getByRole("button", { name: "Close step help" }).click();
  await expect(panel).toBeHidden();
  await shape.scrollIntoViewIfNeeded();
  if (isMobile) await shape.tap();
  else await shape.click();
  await expect(panel).toContainText("How do I shape my dough?");
  await expect(panel.locator("ol > li")).toHaveCount(5);
  await expect(panel).toContainText("smooth side DOWN and seam side UP");
  await expect(panel).toContainText("Do not knead");
  await expect(panel.getByRole("link")).toHaveAttribute(
    "href",
    "https://www.youtube.com/watch?v=BzrFfUvRlTU&t=1190s",
  );
  const bounds = await panel.boundingBox();
  const viewport = page.viewportSize()!;
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height);
  // Click the uncovered edge; this must dismiss without changing navigation.
  await page.mouse.click(2, 2);
  await expect(panel).toBeHidden();
  await expect(page).toHaveURL(/#recipe$/);
  await shape.click();
  if (isMobile) await shape.tap();
  else await shape.click();
  await expect(panel).toBeHidden();
});

test("cooking steps use the same help without changing progress or timers", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Let’s bake" }).click();
  for (let i = 0; i < 9; i++)
    await page.getByRole("button", { name: "Next step", exact: true }).click();
  await page.getByRole("button", { name: "Bulk fermentation help" }).click();
  await expect(page.getByRole("dialog")).toContainText("Approximately 4 hours");
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("I’ve completed this step")).not.toBeChecked();
  await expect(
    page.getByRole("button", { name: "Start timer", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await page.getByRole("button", { name: "Shaping help", exact: true }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "How do I shape my dough?",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByLabel("I’ve completed this step")).not.toBeChecked();
});
