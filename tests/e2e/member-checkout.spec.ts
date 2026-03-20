import { expect, test } from "@playwright/test";

test("member can start and confirm a sandbox checkout", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Email").fill("member@cercle1000.local");
  await page.getByLabel("Mot de passe").fill("Member123!");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await page.goto("/billing");
  await page.getByRole("button", { name: "Choisir cette offre" }).nth(1).click();

  await expect(page).toHaveURL(/\/billing\/history/);
  await page.getByRole("button", { name: "Confirmer le paiement" }).click();

  await expect(page.getByText("confirmed")).toBeVisible();
});
