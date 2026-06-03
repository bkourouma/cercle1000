# Guide utilisateur des comptes et du workflow de recette

Ce guide decrit le parcours voulu pour tester l'application sans comptes membres crees par defaut.

Derniere mise a jour: 2026-05-05.

Principe de depart:
- le seed standard cree uniquement le compte administrateur initial;
- les comptes candidat, membre, invite et premium sont crees pendant la recette;
- cela permet de tester le vrai parcours: decouverte, candidature, inscription, verification email, validation admin, connexion, puis acces membre.

Sources de reference:
- `prisma/seed.ts`
- `auth.ts`
- `lib/auth/user-service.ts`
- `lib/applications/service.ts`
- `lib/auth/navigation.ts`
- `lib/auth/permissions.ts`
- `components/forms/application-modal.tsx`
- `app/(public)/signup/page.tsx`
- `app/(admin)/admin/users/page.tsx`

## 1. Point de depart

Avant de tester, remettre la base dans l'etat de depart:

```bash
npm run prisma:generate
npm run prisma:seed
npm run dev
```

Ouvrir ensuite:

```text
http://localhost:3000
```

Etat attendu apres `npm run prisma:seed`:

| Type | Email | Mot de passe | Etat attendu |
| --- | --- | --- | --- |
| Admin initial | `admin@cercle1000.local` | `Admin123!` | Existe et peut se connecter |
| Membre standard | Aucun | A creer pendant la recette | N'existe pas par defaut |
| Membre premium | Aucun | A creer pendant la recette | N'existe pas par defaut |
| Invite / filleul | Aucun | A creer pendant la recette | N'existe pas par defaut |
| Compte non verifie | Aucun | A creer pendant la recette | N'existe pas par defaut |

Note technique:
- l'ancien seed de demonstration peut etre reactive explicitement avec `SEED_DEMO_MEMBER_ACCOUNTS=true`;
- en usage normal, ne pas activer cette option, car elle recree les comptes membres de demonstration.

## 2. Ordre recommande

Le parcours de recette conseille est le suivant:

| Etape | Qui agit | Compte utilise ou cree | Objectif |
| --- | --- | --- | --- |
| 1 | Visiteur | Aucun | Verifier les pages publiques |
| 2 | Admin | `admin@cercle1000.local` | Verifier que le back-office demarre |
| 3 | Visiteur | Candidature sans compte | Tester le formulaire de candidature public |
| 4 | Visiteur | Compte Awa | Tester inscription, verification email, connexion |
| 5 | Admin | Admin | Approuver la candidature d'Awa |
| 6 | Awa | Compte membre standard | Tester l'espace membre |
| 7 | Visiteur | Compte Kady non verifie | Tester le blocage avant verification email |
| 8 | Awa + Fatou | Parrainage / invite | Tester l'inscription d'un deuxieme membre |
| 9 | Mariam + Admin | Compte premium | Tester passage premium |
| 10 | Admin | Back-office complet | Verifier utilisateurs, candidatures, contenus, offres, evenements |

## 3. Compte admin initial

Compte disponible apres seed:

| Champ | Valeur |
| --- | --- |
| URL | `/connexion` |
| Email | `admin@cercle1000.local` |
| Mot de passe | `Admin123!` |
| Role | `admin` |
| Arrivee attendue | `/admin` |

Controle a faire:
1. Aller sur `/connexion`.
2. Se connecter avec l'admin.
3. Verifier que le back-office s'ouvre.
4. Verifier les menus `Dashboard`, `Candidatures`, `Membres`, `Utilisateurs`, `Contenus`, `Formations`, `Offres`, `Evenements`.

## 4. Etape visiteur public

Commencer sans connexion.

Pages a verifier:
- `/`
- `/cercle`
- `/videos`
- `/masterclasses`
- `/blog`
- `/connexion`
- `/inscription`

Resultat attendu:
- les pages publiques sont visibles;
- les pages membre et admin redirigent vers `/connexion`;
- aucun compte membre n'existe encore.

## 5. Candidature publique sans compte

Objectif:
- verifier qu'une personne peut candidater sans etre deja connectee.

Depuis `/cercle`, cliquer sur `Soumettre ma candidature`.

Saisir ces donnees:

| Champ | Valeur |
| --- | --- |
| Prenom | `Idriss` |
| Nom | `Mensah` |
| Email | `idriss.mensah.recette@example.com` |
| Pays africain | `Benin` |
| Ville | `Porto-Novo` |
| Profession ou activite | `Etudiant` |
| Niveau d'etudes | `Licence` |
| Pourquoi voulez-vous apprendre l'IA ? | `Je veux apprendre l'IA parce que je vois deja son impact dans les etudes, le travail et la creation de projets. Je veux progresser avec methode pour ne pas rester spectateur.` |
| Comment comptez-vous utiliser ces apprentissages ? | `Je veux utiliser les apprentissages pour automatiser mes recherches, creer des supports de cours, mieux organiser mes idees et aider une association locale avec des outils simples.` |
| Quel impact visez-vous dans votre communaute ? | `Je veux former d'autres jeunes de mon quartier a utiliser l'IA pour apprendre, chercher des opportunites et produire des contenus utiles avec plus de confiance.` |

Resultat attendu:
- message de succes de candidature;
- la candidature apparait ensuite dans le back-office admin, menu `Candidatures`;
- cette personne ne peut pas encore se connecter, car elle n'a pas cree de compte applicatif.

## 6. Creation du membre standard Awa

Objectif:
- tester le vrai parcours d'inscription, verification email, candidature liee au compte, approbation admin, puis connexion membre.

### 6.1 Inscription du compte

Aller sur `/inscription`.

Saisir:

| Champ | Valeur |
| --- | --- |
| Prenom | `Awa` |
| Nom | `Traore` |
| Email | `awa.traore.recette@example.com` |
| Mot de passe | `AwaMember123!` |
| Pays | `Cote d'Ivoire` |
| Profession | `Entrepreneure` |
| Niveau en IA | `debutant` |
| Objectif principal | `Automatiser mes ventes, mes contenus et mon organisation quotidienne` |
| Langue preferee | `fr` |
| Code de parrainage | laisser vide |

Resultat attendu:
- une page de verification s'affiche;
- en local, cliquer sur le lien `Verifier mon compte`;
- l'application revient vers `/connexion`.

### 6.2 Connexion apres verification

Se connecter avec:

| Champ | Valeur |
| --- | --- |
| Email | `awa.traore.recette@example.com` |
| Mot de passe | `AwaMember123!` |

Resultat attendu:
- connexion acceptee;
- arrivee dans l'espace membre, generalement `/dashboard`.

### 6.3 Candidature avec le compte Awa

Toujours avec le meme email, soumettre une candidature depuis `/cercle`.

Saisir:

| Champ | Valeur |
| --- | --- |
| Prenom | `Awa` |
| Nom | `Traore` |
| Email | `awa.traore.recette@example.com` |
| Pays africain | `Cote d'Ivoire` |
| Ville | `` |
| Profession ou activite | `Entrepreneure` |
| Niveau d'etudes | `Autodidacte` |
| Pourquoi voulez-vous apprendre l'IA ? | `Je veux apprendre l'IA pour structurer mon activite, gagner du temps dans mes operations et mieux comprendre comment utiliser les outils generatifs sans me disperser.` |Abidjan
| Comment comptez-vous utiliser ces apprentissages ? | `Je veux creer des routines de vente, produire des contenus plus reguliers, analyser mes retours clients et automatiser les taches repetitives de mon activite.` |
| Quel impact visez-vous dans votre communaute ? | `Je veux partager ce que j'apprends avec d'autres entrepreneures afin qu'elles puissent utiliser l'IA pour mieux organiser leurs ventes et gagner en autonomie.` |

### 6.4 Validation admin

Se reconnecter avec l'admin:

| Champ | Valeur |
| --- | --- |
| Email | `admin@cercle1000.local` |
| Mot de passe | `Admin123!` |

Dans le back-office:
1. Ouvrir `Candidatures`.
2. Retrouver `awa.traore.recette@example.com`.
3. Passer la candidature en `approved` si l'interface propose l'action.
4. Ouvrir `Utilisateurs`.
5. Verifier que le compte Awa est `active`.
6. Si necessaire, mettre le role sur `member_free`.

Resultat attendu:
- Awa devient le membre standard de recette;
- son compte permet de tester l'espace membre.

## 7. Test du membre standard

Se connecter avec:

| Champ | Valeur |
| --- | --- |
| Email | `awa.traore.recette@example.com` |
| Mot de passe | `AwaMember123!` |

Menus a tester:
- `Tableau de bord`
- `Mes formations`
- `Ressources`
- `Communaute`
- `Evenements`
- `Notifications`
- `Certifications`
- `Parametres`
- `Parrainage`, si visible dans la navigation

Controle:
- le membre ne doit pas acceder au back-office `/admin`;
- les contenus premium doivent rester limites tant que le compte n'est pas premium.

## 8. Compte non verifie Kady

Objectif:
- verifier que la connexion est bloquee tant que l'email n'est pas verifie.

Aller sur `/inscription`.

Saisir:

| Champ | Valeur |
| --- | --- |
| Prenom | `Kady` |
| Nom | `Bamba` |
| Email | `kady.bamba.pending@example.com` |
| Mot de passe | `KadyPending123!` |
| Pays | `Senegal` |
| Profession | `Formatrice` |
| Niveau en IA | `debutant` |
| Objectif principal | `Comprendre les bases de l'IA avant de former mon entourage` |
| Langue preferee | `fr` |
| Code de parrainage | laisser vide |

Important:
- ne pas cliquer sur le lien `Verifier mon compte`.

Ensuite, essayer de se connecter avec:

| Champ | Valeur |
| --- | --- |
| Email | `kady.bamba.pending@example.com` |
| Mot de passe | `KadyPending123!` |

Resultat attendu:
- connexion refusee;
- message du type `Identifiants invalides ou compte non verifie`.

## 9. Creation d'un membre invite Fatou

Objectif:
- tester un deuxieme compte membre, utile pour la communaute, les evenements et le parrainage.

### 9.1 Recuperer le code de parrainage d'Awa

1. Se connecter avec `awa.traore.recette@example.com`.
2. Ouvrir la page `Parrainage` si elle est disponible.
3. Copier le code affiche.

Si la page de parrainage n'est pas visible dans la navigation, passer cette etape et creer Fatou sans code.

### 9.2 Inscrire Fatou

Aller sur `/inscription`.

Saisir:

| Champ | Valeur |
| --- | --- |
| Prenom | `Fatou` |
| Nom | `Kone` |
| Email | `fatou.kone.recette@example.com` |
| Mot de passe | `FatouInvitee123!` |
| Pays | `Mali` |
| Profession | `Dirigeante associative` |
| Niveau en IA | `debutant` |
| Objectif principal | `Utiliser l'IA pour mieux organiser les projets de mon association` |
| Langue preferee | `fr` |
| Code de parrainage | code d'Awa si disponible, sinon laisser vide |

Cliquer ensuite sur `Verifier mon compte`.

### 9.3 Candidature de Fatou

Soumettre une candidature avec:

| Champ | Valeur |
| --- | --- |
| Prenom | `Fatou` |
| Nom | `Kone` |
| Email | `fatou.kone.recette@example.com` |
| Pays africain | `Mali` |
| Ville | `Bamako` |
| Profession ou activite | `Dirigeante associative` |
| Niveau d'etudes | `Master` |
| Pourquoi voulez-vous apprendre l'IA ? | `Je veux apprendre l'IA pour mieux organiser les activites de mon association, gagner du temps et structurer nos supports de communication.` |
| Comment comptez-vous utiliser ces apprentissages ? | `Je veux utiliser les outils IA pour planifier nos projets, preparer des documents, analyser les besoins des beneficiaires et creer des contenus de sensibilisation.` |
| Quel impact visez-vous dans votre communaute ? | `Je veux rendre ces outils accessibles a des jeunes et des femmes de ma communaute afin qu'ils puissent apprendre plus vite et mieux presenter leurs projets.` |

Admin:
1. Ouvrir `Candidatures`.
2. Approuver Fatou.
3. Verifier dans `Utilisateurs` que son role est `member_free` et son statut `active`.

## 10. Creation du membre premium Mariam

Objectif:
- tester le passage d'un compte standard vers premium.

### 10.1 Inscription

Aller sur `/inscription`.

Saisir:

| Champ | Valeur |
| --- | --- |
| Prenom | `Mariam` |
| Nom | `Doumbia` |
| Email | `mariam.doumbia.recette@example.com` |
| Mot de passe | `MariamPremium123!` |
| Pays | `Cote d'Ivoire` |
| Profession | `Consultante` |
| Niveau en IA | `intermediaire` |
| Objectif principal | `Piloter des projets IA pour mes clients et mon equipe` |
| Langue preferee | `fr` |
| Code de parrainage | laisser vide ou utiliser le code d'Awa |

Cliquer sur `Verifier mon compte`.

### 10.2 Candidature

Saisir:

| Champ | Valeur |
| --- | --- |
| Prenom | `Mariam` |
| Nom | `Doumbia` |
| Email | `mariam.doumbia.recette@example.com` |
| Pays africain | `Cote d'Ivoire` |
| Ville | `Abidjan` |
| Profession ou activite | `Consultante` |
| Niveau d'etudes | `Master` |
| Pourquoi voulez-vous apprendre l'IA ? | `Je veux renforcer mes competences en IA pour accompagner des dirigeants et transformer des idees en methodes concretes, mesurables et utiles.` |
| Comment comptez-vous utiliser ces apprentissages ? | `Je veux structurer des ateliers, creer des modeles de diagnostic, automatiser la veille et proposer des plans d'action IA plus solides a mes clients.` |
| Quel impact visez-vous dans votre communaute ? | `Je veux aider des equipes locales a adopter l'IA avec methode, sans dependance excessive aux outils et avec une vraie comprehension des usages.` |

### 10.3 Passage premium

Deux options de test existent.

Option A - par le back-office:
1. Se connecter en admin.
2. Ouvrir `Utilisateurs`.
3. Retrouver `mariam.doumbia.recette@example.com`.
4. Mettre `Role` sur `Membre premium`.
5. Laisser `Statut` sur `Actif`.
6. Enregistrer.

Option B - par le parcours paiement si disponible:
1. Se connecter avec Mariam.
2. Ouvrir `Offres` ou `Billing`.
3. Choisir l'offre premium.
4. Confirmer le paiement avec le provider mock.
5. Verifier ensuite les droits premium.

Resultat attendu:
- Mariam devient le compte de recette premium;
- elle permet de tester contenus premium, replays, offres et certificats si ces donnees sont disponibles.

## 11. Back-office a tester avec l'admin

Utiliser:

| Champ | Valeur |
| --- | --- |
| Email | `admin@cercle1000.local` |
| Mot de passe | `Admin123!` |

Parcours admin recommande:

1. `Dashboard`
   - verifier les indicateurs generaux.

2. `Candidatures`
   - verifier Idriss, Awa, Fatou et Mariam;
   - approuver ou refuser selon le scenario.

3. `Membres`
   - verifier que les comptes approuves apparaissent.

4. `Utilisateurs`
   - verifier les roles et statuts;
   - controler que Kady reste `pending_verification`;
   - passer Mariam en `member_premium` si le test premium passe par l'admin.

5. `Communaute`
   - verifier les discussions creees par les membres;
   - tester moderation si besoin.

6. `Parrainage`
   - verifier le lien entre Awa et Fatou si Fatou a utilise le code d'Awa.

7. `Videos`, `Contenus`, `Blog`, `Formations`, `Ressources`
   - verifier que les contenus publics, membres et premium sont coherents.

8. `Offres`
   - verifier l'offre premium et les coupons.

9. `Evenements`
   - verifier les evenements;
   - tester les inscriptions avec Awa, Fatou et Mariam.

## 12. Comptes crees pendant la recette

Au fil du parcours, on obtient normalement:

| Profil de recette | Email | Mot de passe | Etat attendu |
| --- | --- | --- | --- |
| Admin initial | `admin@cercle1000.local` | `Admin123!` | Cree par seed |
| Candidat sans compte | `idriss.mensah.recette@example.com` | Aucun | Candidature uniquement |
| Membre standard | `awa.traore.recette@example.com` | `AwaMember123!` | Cree et verifie pendant la recette |
| Compte non verifie | `kady.bamba.pending@example.com` | `KadyPending123!` | Cree mais non verifie |
| Invite / filleul | `fatou.kone.recette@example.com` | `FatouInvitee123!` | Cree et verifie pendant la recette |
| Premium | `mariam.doumbia.recette@example.com` | `MariamPremium123!` | Cree, verifie, puis passe premium |

## 13. Diagnostic rapide

Si un compte ne fonctionne pas:
1. Verifier l'URL: `http://localhost:3000`.
2. Verifier que le compte a ete verifie par email.
3. Verifier dans `Admin > Utilisateurs` que le statut est `active`.
4. Verifier le role:
   - Awa: `member_free`
   - Fatou: `member_free`
   - Mariam: `member_premium`
   - Kady: `pending_verification`
5. Si la base doit etre remise a zero, relancer:

```bash
npm run prisma:seed
```

Attention:
- relancer le seed standard supprime les anciens comptes membres de demonstration historiques;
- les comptes que vous creez avec les emails de recette ci-dessus restent des comptes applicatifs normaux tant qu'ils ne font pas partie des anciens emails `member@cercle1000.local`, `premium@cercle1000.local`, `invitee@cercle1000.local`, `pending@cercle1000.local`.
