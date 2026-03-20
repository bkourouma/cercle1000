import { expect, test } from "@playwright/test";

async function signIn(page: Parameters<typeof test>[0] extends never ? never : any, email: string, password: string) {
  await page.goto("/connexion");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Mot de passe").fill(password);
  await page.getByRole("button", { name: "Se connecter" }).click();
}

test.setTimeout(60_000);

test("production core smoke validates auth admin billing and learning @smoke", async ({ browser }) => {
  const memberContext = await browser.newContext();
  const memberPage = await memberContext.newPage();

  await signIn(memberPage, "member@cercle1000.local", "Member123!");
  await memberPage.waitForURL(/\/dashboard/, { timeout: 15_000 });

  await memberPage.goto("/billing");
  await memberPage.getByRole("button", { name: "Choisir cette offre" }).first().click();
  await memberPage.waitForURL(/\/billing\/history/, { timeout: 15_000 });
  const confirmPaymentForm = memberPage
    .locator("form")
    .filter({ has: memberPage.getByRole("button", { name: "Confirmer le paiement" }) })
    .first();
  await confirmPaymentForm.evaluate((node) => {
    (node as HTMLFormElement).requestSubmit();
  });
  await memberPage.waitForURL(/confirmed=1/, { timeout: 15_000 });
  await expect(memberPage.getByRole("cell", { name: "Disponible" }).first()).toBeVisible();

  await memberPage.goto("/courses/foundations-ia");
  await memberPage.getByRole("link", { name: "Ouvrir la lecon" }).first().click();
  await memberPage.getByRole("button", { name: "Marquer comme terminee" }).click();
  await memberPage.goto("/courses/foundations-ia");
  await expect(memberPage.getByText("Statut: completed")).toBeVisible();

  await memberContext.close();

  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  const courseSlug = `smoke-${Date.now()}`;

  await signIn(adminPage, "admin@cercle1000.local", "Admin123!");
  await adminPage.waitForURL(/\/dashboard/, { timeout: 15_000 });
  await adminPage.goto("/admin/courses");
  await expect(adminPage.getByRole("heading", { name: "Gestion pedagogique" })).toBeVisible({
    timeout: 15_000
  });
  await adminPage.getByLabel("Titre").fill("Smoke Test Course");
  await adminPage.getByLabel("Slug").fill(courseSlug);
  await adminPage.getByLabel("Niveau").fill("intermediate");
  await adminPage.getByLabel("Audience tags").fill("ops,manager");
  await adminPage.getByLabel("Politique d'acces").fill("member");
  await adminPage.getByLabel("Resume").fill("Validation smoke du noyau de production.");
  await adminPage.getByRole("button", { name: "Enregistrer la formation" }).click();
  await expect(adminPage.getByText("Smoke Test Course")).toBeVisible();

  await adminContext.close();
});
