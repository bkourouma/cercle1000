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
  await expect(adminPage.getByRole("heading", { name: "PDF et PowerPoint pedagogiques" })).toBeVisible({
    timeout: 15_000
  });
  await adminPage.getByLabel("Titre").fill("Smoke Test Support");
  await adminPage.getByLabel("Slug").fill(courseSlug);
  await adminPage.getByLabel("Lien du document").fill("https://cdn.example.com/smoke-test.pdf");
  await adminPage.getByLabel("Date de publication").fill("2026-04-24T08:00:00.000Z");
  await adminPage.getByLabel("Tags metiers").fill("ops,manager");
  await adminPage.getByLabel("Tags thematiques").fill("smoke,formation");
  await adminPage.getByLabel("Description").fill("Validation smoke du noyau de production.");
  await adminPage.getByRole("button", { name: "Enregistrer le support" }).click();
  await expect(adminPage.getByText("Smoke Test Support")).toBeVisible();
  await adminPage.goto("/admin/curriculum");
  await expect(adminPage.getByRole("heading", { name: "Gestion des cursus de formation" })).toBeVisible();

  await adminContext.close();
});
