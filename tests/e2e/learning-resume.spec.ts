import { expect, test } from "@playwright/test";

test("member can resume a course and preserve completion state", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Email").fill("member@cercle1000.local");
  await page.getByLabel("Mot de passe").fill("Member123!");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await page.goto("/courses/foundations-ia");
  await page.getByRole("link", { name: "Ouvrir la lecon" }).first().click();
  await page.getByRole("button", { name: "Marquer comme terminee" }).click();

  await page.goto("/courses/foundations-ia");
  await expect(page.getByText("Statut: completed")).toBeVisible();
});
