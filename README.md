# Cercle1000

Plateforme web du programme Le Cercle des 1000, en cours de durcissement vers
un noyau de production: persistance reelle, authentification durable, back-office,
paiements, progression d'apprentissage, communaute membre, operations evenementielles
et verification automatisee.

## Stack

- Next.js App Router
- TypeScript
- Prisma + PostgreSQL
- Auth.js Credentials
- Vitest
- Playwright

## Demarrage local

1. Copier `D:\APP\Cercle1000\.env.example` vers `.env.local`.
2. Renseigner au minimum `DATABASE_URL`, `AUTH_SECRET` et `APP_BASE_URL`.
   Pour le parrainage local, verifier aussi `REFERRAL_QUERY_PARAM`, `REFERRAL_SHARE_PATH`
   et `REFERRAL_CODE_LENGTH`.
3. Installer les dependances:

```bash
npm install
```

4. Generer Prisma et appliquer les migrations:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

5. Lancer l'application:

```bash
npm run dev
```

## Comptes de seed

- Admin: `admin@cercle1000.local` / `Admin123!`

Par defaut, aucun compte membre n'est cree par le seed. Les comptes candidat,
membre, invite et premium sont crees pendant la recette fonctionnelle afin de
tester le parcours complet.

Pour recreer les anciens comptes membres de demonstration, lancer explicitement
le seed avec `SEED_DEMO_MEMBER_ACCOUNTS=true`.

## Scripts utiles

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run prisma:generate`
- `npm run prisma:migrate`
- `npm run prisma:seed`
- `npm run test:unit`
- `npm run test:integration`
- `npm run test:contract`
- `npm run test:e2e`
- `npm run test:ci`

## Verification automatisee

Pipeline minimum avant livraison:

```bash
npm run lint
npx tsc --noEmit
npm run test:integration
npm run test:contract
npm run build
```

Smoke browser du noyau de production:

```bash
npx playwright test tests/e2e/production-core-smoke.spec.ts
```

Les fixtures partagees pour les tests sur base reelle sont disponibles dans
`D:\APP\Cercle1000\tests\integration\fixtures\database.ts` et
`D:\APP\Cercle1000\tests\integration\fixtures\auth.ts`.

Validation locale confirmee le 20 mars 2026:

- `npm run lint`
- `npx tsc --noEmit`
- `npm run test:integration`
- `npm run test:contract`
- `npm run test:ci`
- `npm run build`
- `npm run prisma:seed`
- `npx playwright test tests/e2e/production-core-smoke.spec.ts`

## Flux auth locaux

- L'inscription cree un compte `pending_verification` et genere un lien de verification.
- En local, les liens de verification et de reinitialisation sont exposes via les reponses API et stockes comme notifications.
- La connexion effective de l'interface passe par Auth.js et les sessions JWT.

## Flux communaute locaux

- Le feed membre est disponible dans `D:\APP\Cercle1000\app\(member)\communaute\page.tsx`.
- Les notifications de reponse et de mention sont visibles dans
  `D:\APP\Cercle1000\app\(member)\notifications\page.tsx`.
- Les operations de moderation et les metriques communautaires sont centralisees dans
  `D:\APP\Cercle1000\app\(admin)\admin\community\page.tsx`.

## Flux evenements locaux

- Le catalogue membre et le detail d'un evenement sont disponibles dans
  `D:\APP\Cercle1000\app\(member)\evenements-membre\page.tsx` et
  `D:\APP\Cercle1000\app\(member)\evenements-membre\[eventSlug]\page.tsx`.
- Les operations admin sur capacite, roster, attendance et replay sont centralisees dans
  `D:\APP\Cercle1000\app\(admin)\admin\events\page.tsx` et
  `D:\APP\Cercle1000\app\(admin)\admin\events\[eventSlug]\page.tsx`.
- Les notifications de confirmation, waitlist, promotion et replay sont visibles dans
  `D:\APP\Cercle1000\app\(member)\notifications\page.tsx`.

## Documentation produit

- [MVP Spec](D:\APP\Cercle1000\specs\001-cercle-platform-mvp\spec.md)
- [MVP Plan](D:\APP\Cercle1000\specs\001-cercle-platform-mvp\plan.md)
- [Production Core Spec](D:\APP\Cercle1000\specs\002-production-platform-core\spec.md)
- [Production Core Plan](D:\APP\Cercle1000\specs\002-production-platform-core\plan.md)
- [Production Core Tasks](D:\APP\Cercle1000\specs\002-production-platform-core\tasks.md)
- [Member Community Spec](D:\APP\Cercle1000\specs\004-member-community\spec.md)
- [Member Community Plan](D:\APP\Cercle1000\specs\004-member-community\plan.md)
- [Member Community Tasks](D:\APP\Cercle1000\specs\004-member-community\tasks.md)
- [Member Events Spec](D:\APP\Cercle1000\specs\005-member-events\spec.md)
- [Member Events Plan](D:\APP\Cercle1000\specs\005-member-events\plan.md)
- [Member Events Tasks](D:\APP\Cercle1000\specs\005-member-events\tasks.md)

## Validation rapide

- Verifier l'inscription, la verification email et la reconnexion
- Verifier la mise a jour du profil via `D:\APP\Cercle1000\app\api\me\profile\route.ts`
- Verifier le parcours de parrainage via `D:\APP\Cercle1000\app\(member)\referrals\page.tsx`
  et `D:\APP\Cercle1000\app\(admin)\admin\referrals\page.tsx`
- Verifier le parcours communaute via `D:\APP\Cercle1000\app\(member)\communaute\page.tsx`
  et `D:\APP\Cercle1000\app\(admin)\admin\community\page.tsx`
- Verifier le parcours evenements via `D:\APP\Cercle1000\app\(member)\evenements-membre\page.tsx`
  et `D:\APP\Cercle1000\app\(admin)\admin\events\page.tsx`
- Verifier les seeds Prisma et les protections de routes membre/admin
- Executer la pipeline automatisee puis le smoke e2e si la base locale est disponible
