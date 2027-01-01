import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1280, height: 900 },
]) {
  test.describe(`About at ${viewport.width}px`, () => {
    test.use({ viewport });

    test("jumps to each section and keeps all eight founding members visible", async ({ page }) => {
      await page.goto("/about");
      const main = page.getByRole("main");
      const index = main.getByRole("navigation", { name: "On this page" });
      for (const id of ["commitments", "goals", "governance", "contribute"]) {
        await index.locator(`a[href="#${id}"]`).click();
        await expect(page).toHaveURL(new RegExp(`#${id}$`));
        await expect(main.locator(`#${id} h2`)).toBeInViewport();
      }

      await expect(main.getByRole("img", { name: / logo$/ })).toHaveCount(8);
      await expect(main.getByRole("link", { name: "Meet our members" })).toHaveAttribute(
        "href",
        "/members",
      );
      await expect(main.getByRole("link", { name: "Become a member" })).toHaveAttribute(
        "href",
        /enrollment\.lfx\.linuxfoundation\.org/,
      );
    });

    test("expands work, the letter and proposal links in place", async ({ page }) => {
      await page.goto("/about");
      const goal = page.locator("#goal-01");
      const toggle = goal.locator("summary");
      await expect(goal.getByText("How we’ll measure it")).toBeVisible();
      await expect(goal.getByRole("list")).toBeHidden();
      await toggle.press("Enter");
      await expect(goal.getByRole("listitem")).toHaveCount(4);
      await toggle.press("Enter");
      await expect(goal.getByRole("list")).toBeHidden();
      await page.getByText("Read the full letter").click();
      await expect(page.getByText("React did that.")).toBeVisible();
      await page.getByText("Propose a change").click();
      const actions = page.locator("#contribute");
      await expect(actions.getByRole("link", { name: "React RFCs" })).toHaveAttribute(
        "href",
        "https://github.com/reactjs/rfcs",
      );
      await expect(actions.getByRole("link", { name: "React Native RFCs" })).toHaveAttribute(
        "href",
        "https://github.com/react-native-community/discussions-and-proposals",
      );
    });
  });
}
