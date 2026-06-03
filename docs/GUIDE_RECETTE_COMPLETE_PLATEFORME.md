<!-- Existing references reused: Next.js App Router routes, Prisma seed data, Auth.js credentials, current public/member/admin interfaces. -->
# Guide de recette complet de la plateforme

## Objectif

Ce document sert de guide de test manuel complet pour la plateforme **Le Cercle des 1000**.

Il couvre :

- le front public
- les parcours d'authentification
- l'espace membre
- l'espace admin
- les formulaires présents dans l'application
- les données de test recommandées

## Prérequis

Avant de commencer :

1. Vérifier que la base est migrée.
2. Vérifier que les données de seed sont chargées.
3. Démarrer l'application en local.

Commandes recommandées :

```bash
npm run prisma:generate
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

URL locale de travail :

```text
http://localhost:3001
```

Si le serveur de developpement demarre sur un autre port, remplacez simplement `3001` par le port effectivement affiche au lancement et conservez toujours la meme origine pendant toute la recette.

## Comptes de test seedés

| Profil | Email | Mot de passe | Usage recommandé |
|---|---|---|---|
| Admin | `admin@cercle1000.local` | `Admin123!` | Tester tout le back-office |
| Membre standard | `member@cercle1000.local` | `Member123!` | Tester l'espace membre gratuit/approuvé |
| Membre premium | `premium@cercle1000.local` | `Premium123!` | Tester les accès premium, replays, certificats |
| Membre en attente atelier | `invitee@cercle1000.local` | `Invitee123!` | Tester les cas de liste d'attente |
| Compte non vérifié | `pending@cercle1000.local` | `Pending123!` | Vérifier le refus de connexion avant validation email |

## Codes et données seed utiles

- Code de parrainage membre standard : `AWA2026A`
- Code de parrainage membre premium : `MARIAM26`
- Candidature seed en attente : `candidat@exemple.africa`
- Abonné newsletter confirmé : `awa.newsletter@example.com`
- Abonné newsletter en attente : `candidat@exemple.africa`

## Ordre de recette conseillé

1. Front public
2. Inscription, vérification, connexion
3. Espace membre standard
4. Espace membre premium
5. Flux paiement sandbox
6. Espace admin
7. Régressions de redirection et protections d'accès

---

## 1. Front public

### 1.1 Accueil `/`

À vérifier :

- le hero s'affiche correctement en mobile et desktop
- les CTA `Poser ma candidature` et `S'inscrire à la newsletter` sont visibles
- les statistiques mission s'affichent
- la section vidéos charge les cartes YouTube
- la section témoignages s'affiche
- la newsletter est présente
- le CTA final redirige vers la candidature

Formulaires à tester :

- modal de candidature
- newsletter

Résultat attendu :

- aucune notion de paiement n'apparaît sur l'accueil
- le message de mission gratuite et panafricaine est clair

### 1.2 Page Le Cercle `/cercle`

À vérifier :

- le positionnement “bourse gratuite” est explicite
- la FAQ s'ouvre/ferme correctement
- le formulaire de candidature en modal fonctionne depuis cette page aussi
- les critères affichés sont qualitatifs et non financiers

### 1.3 Catalogue vidéos `/videos`

À vérifier :

- la recherche filtre bien par mot-clé
- le filtre de catégorie fonctionne
- les badges `Formation` s'affichent
- le hint “liste complète réservée aux membres” apparaît sur les vidéos formation

Données de test :

- recherche : `IA`
- recherche : `assistant`
- catégorie : `Formations`
- catégorie : `Actualites IA`

### 1.4 Blog `/blog`

À vérifier :

- la liste des articles s'affiche
- les tags sont visibles
- le CTA newsletter est présent
- le CTA vers le Cercle est présent

### 1.5 Article de blog `/blog/[slug]`

Slug seed recommandé :

- `/blog/strategie-ia-pour-pme`
- `/blog/veille-ia-simple`

À vérifier :

- le titre, l'extrait, les tags et la date s'affichent
- le contenu article s'affiche correctement
- le formulaire newsletter est présent
- le CTA vers la candidature est présent

### 1.6 Masterclasses `/masterclasses`

À vérifier :

- la prochaine masterclass est mise en avant
- le compte à rebours s'affiche
- la distinction entre gratuit sur le site principal et payant ici est claire
- les cartes `À venir` et `Disponible en replay` s'affichent

### 1.7 Contact `/contact`

À vérifier :

- la page est lisible
- le formulaire s'affiche

Important :

- le formulaire de contact est actuellement **UI only**. Il faut surtout vérifier l'affichage et l'ergonomie, pas un envoi réel.

### 1.8 Redirections publiques

Tester les URL suivantes :

- `/program`
- `/programme`
- `/faq`
- `/pricing`
- `/tarifs`
- `/offers`
- `/offres`
- `/events`
- `/evenements`

Résultat attendu :

- `/program`, `/programme`, `/faq` redirigent vers `/cercle`
- `/pricing`, `/tarifs`, `/offers`, `/offres`, `/events`, `/evenements` redirigent vers `/masterclasses`

---

## 2. Authentification

### 2.1 Inscription `/inscription`

À vérifier :

- tous les champs sont visibles
- le compte est créé
- la redirection mène vers `/verification`
- le lien de vérification local est affiché

Données de test recommandées :

| Champ | Valeur |
|---|---|
| Prénom | `Koffi` |
| Nom | `Mensah` |
| Email | `koffi.mensah.test+01@example.com` |
| Mot de passe | `Test1234!` |
| Pays | `Ghana` |
| Profession | `Consultant` |
| Niveau en IA | `Débutant` |
| Objectif principal | `Automatiser ma veille et créer des supports clients` |
| Langue préférée | `fr` |
| Code de parrainage | `AWA2026A` |

### 2.2 Vérification `/verification`

À vérifier :

- le lien généré est affiché
- le clic sur `Vérifier mon compte` active bien le compte
- le retour vers `/connexion` est possible

### 2.3 Connexion `/connexion`

Scénarios à tester :

- connexion admin avec `admin@cercle1000.local`
- connexion membre avec `member@cercle1000.local`
- connexion premium avec `premium@cercle1000.local`
- tentative de connexion du compte non vérifié `pending@cercle1000.local`

Résultat attendu :

- les comptes actifs se connectent
- le compte non vérifié affiche un refus propre

### 2.4 Mot de passe oublié `/mot-de-passe-oublie`

À vérifier :

- le formulaire accepte un email
- la page affiche le message `Lien de reinitialisation genere.`

Important :

- le lien de reset n'est pas affiché dans l'UI.
- pour le récupérer en local, utiliser directement l'API.

Exemple :

```bash
curl -X POST http://localhost:3000/api/auth/password-reset/request ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"member@cercle1000.local\"}"
```

Résultat attendu :

- la réponse JSON contient `resetUrl`

### 2.5 Reset password via API

Exemple :

```bash
curl -X POST http://localhost:3000/api/auth/password-reset/confirm ^
  -H "Content-Type: application/json" ^
  -d "{\"token\":\"<TOKEN>\",\"newPassword\":\"NewPass123!\"}"
```

---

## 3. Formulaires publics

### 3.1 Newsletter

Présent sur :

- `/`
- `/blog`
- `/blog/[slug]`
- footer public

Données de test :

| Champ | Valeur |
|---|---|
| Nom | `Awa Test` |
| Email | `newsletter.test+01@example.com` |
| Consentement | coché |

Résultat attendu :

- un toast de succès apparaît
- l'inscription passe en double opt-in

Pour récupérer le lien de confirmation en local :

```bash
curl -X POST http://localhost:3000/api/newsletter/subscribe ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"newsletter.test+02@example.com\",\"name\":\"Awa Test\",\"consent\":true}"
```

Résultat attendu :

- la réponse JSON contient `subscription.confirmationUrl`

### 3.2 Candidature Cercle

Présente sur :

- `/`
- `/cercle`

Données de test :

| Champ | Valeur |
|---|---|
| Prénom | `Idriss` |
| Nom | `Mensah` |
| Email | `idriss.candidature+01@example.com` |
| Pays africain | `Benin` |
| Ville | `Porto-Novo` |
| Profession | `Etudiant` |
| Niveau d'études | `Licence` |
| Pourquoi veux-tu apprendre l'IA ? | `Je veux apprendre l'IA pour ne pas rester spectateur de la transformation en cours, améliorer mes méthodes de travail et créer des projets utiles dans mon environnement.` |
| Comment comptes-tu utiliser ces formations ? | `Je compte utiliser les formations pour automatiser mes recherches, produire de meilleurs supports, structurer mes idées et aider une association locale à mieux travailler.` |
| Quel impact veux-tu avoir dans ta communauté ? | `Je veux transmettre ce que j'apprendrai à d'autres jeunes, organiser de petites initiations locales et montrer des usages concrets de l'IA dans notre quotidien.` |

Résultat attendu :

- le message final annonce un retour sous 7 jours
- aucune information financière n'est demandée

---

## 4. Espace membre

## 4.1 Protection des routes

Routes à vérifier :

- `/dashboard`
- `/formations`
- `/courses`
- `/mes-cours`
- `/library`
- `/ressources`
- `/communaute`
- `/notifications`
- `/parametres`
- `/billing`
- `/offres-membre`
- `/evenements-membre`
- `/certificates`
- `/certifications`

Résultat attendu :

- si non connecté, redirection vers `/connexion`

### 4.2 Dashboard `/dashboard`

À vérifier :

- salutation personnalisée
- carte membre (`Membre #247`, pays, promotion)
- résumé progression
- notifications
- communauté
- événements
- résumé paiement

Scénarios :

- connexion avec `member@cercle1000.local`
- connexion avec `premium@cercle1000.local`

### 4.3 Formations membres `/formations`

À vérifier :

- les vidéos formation membres s'affichent
- le bouton `Marquer comme vu` fonctionne
- les ressources associées sont visibles si présentes
- la progression globale se met à jour

Compte recommandé :

- `member@cercle1000.local`

### 4.4 Catalogue cours legacy `/courses` et alias `/mes-cours`

À vérifier :

- les cours sont visibles
- le détail d'un cours s'ouvre
- les modules et leçons s'affichent
- les leçons verrouillées restent bloquées si nécessaire

### 4.5 Détail leçon `/lessons/[lessonId]`

À vérifier :

- la leçon s'affiche
- `Marquer comme terminee` fonctionne
- le retour vers le cours fonctionne

Important :

- la zone `Notes rapides` est actuellement **UI only**

### 4.6 Bibliothèque `/library` et alias `/ressources`

À vérifier :

- les ressources s'affichent
- les badges d'accès sont cohérents
- le clic sur `Ouvrir la ressource` fonctionne

### 4.7 Communauté `/communaute`

À vérifier :

- le filtre par topic fonctionne
- on peut publier une discussion
- on peut répondre à une discussion
- les notifications communautaires apparaissent
- l'affichage du fil actif fonctionne via `?post=...`

Données de test discussion :

| Champ | Valeur |
|---|---|
| Titre | `Comment utilisez-vous l'IA pour structurer votre veille hebdomadaire ?` |
| Votre message | `Je cherche une méthode simple pour filtrer les vraies nouveautés et éviter le bruit. Quels prompts ou routines utilisez-vous ?` |
| Sujet principal | `productivite-ia` ou le premier topic disponible |

Données de test réponse :

| Champ | Valeur |
|---|---|
| Votre réponse | `Je recommande une revue hebdomadaire avec trois rubriques : nouveauté, impact métier, action concrète. Commencez petit et gardez un format fixe.` |

### 4.8 Notifications `/notifications`

À vérifier :

- les notifications globales s'affichent
- les notifications communauté s'affichent
- les boutons `Ouvrir` mènent bien à la bonne page

### 4.9 Événements membre `/evenements-membre`

À vérifier :

- la liste des événements s'affiche
- les badges d'accès sont corrects
- l'accès premium est visible comme contrainte quand nécessaire

Scénarios recommandés :

- `member@cercle1000.local` pour un membre standard
- `premium@cercle1000.local` pour un membre premium

### 4.10 Détail événement `/evenements-membre/[eventSlug]`

À vérifier :

- détail, agenda et intervenants
- panneau d'inscription
- timeline de statut
- accès replay

Scénarios :

- événement membre standard
- événement premium
- cas liste d'attente avec `invitee@cercle1000.local`

### 4.11 Parrainage `/referrals`

À vérifier :

- le code de parrainage s'affiche
- le lien de partage s'affiche
- l'historique filleuls/récompenses s'affiche

Compte recommandé :

- `member@cercle1000.local`

### 4.12 Paiement sandbox `/billing` et alias `/offres-membre`

À vérifier :

- les offres s'affichent
- le bouton `Choisir cette offre` crée une transaction
- la redirection vers `/billing/history?...` fonctionne

Scénario recommandé :

- se connecter en `member@cercle1000.local`
- choisir une offre
- arriver sur l'historique
- confirmer puis retester le statut

### 4.13 Historique paiement `/billing/history`

À vérifier :

- la table des transactions s'affiche
- la confirmation sandbox fonctionne
- l'échec sandbox fonctionne

### 4.14 Certificats `/certificates` et alias `/certifications`

À vérifier :

- la liste s'affiche pour `premium@cercle1000.local`
- le certificat seed est téléchargeable
- le code de vérification est visible

### 4.15 Paramètres `/parametres`

À vérifier :

- le formulaire de profil s'affiche
- le sélecteur pays est visible
- le bouton de sauvegarde est présent

Important :

- la page paramètres est actuellement **majoritairement UI only**
- elle sert surtout de contrôle visuel et ergonomique

---

## 5. Espace admin

## 5.1 Protection admin

À vérifier :

- un membre standard ne peut pas ouvrir `/admin`
- un admin authentifié peut ouvrir toutes les routes `/admin/*`

### 5.2 Dashboard admin `/admin`

À vérifier :

- les métriques se chargent
- l'activité récente s'affiche

### 5.3 Analytics `/admin/analytics`

À vérifier :

- les cartes de métriques s'affichent
- les tendances et barres de progression s'affichent
- le journal d'activité s'affiche

### 5.4 Candidatures `/admin/candidatures`

À vérifier :

- les candidatures se listent
- les statuts `pending`, `approved`, `rejected` sont modifiables
- la note interne est enregistrable

Données de test décision :

| Champ | Valeur |
|---|---|
| Décision | `approved` |
| Note interne | `Profil motivé, candidature claire, admission recommandée.` |

Puis retester :

- avec `rejected`
- avec `pending`

### 5.5 Membres `/admin/membres`

À vérifier :

- la liste des membres s'affiche
- les numéros, pays, cohortes et rôles s'affichent
- l'export CSV fonctionne

### 5.6 Newsletter `/admin/newsletter`

À vérifier :

- les compteurs abonnés/confirmés/en attente sont cohérents
- le formulaire d'envoi fonctionne
- l'action crée bien une trace admin

Données de test :

| Champ | Valeur |
|---|---|
| Sujet | `Edition test recette - IA et productivite` |
| Contenu | `Bonjour, ceci est un envoi de recette pour verifier la preparation newsletter depuis le back-office.` |

### 5.7 Vidéos `/admin/videos`

À vérifier :

- création d'une vidéo
- mise à jour d'une vidéo existante via le même `youtubeId`
- distinction public/membres

Données de test :

| Champ | Valeur |
|---|---|
| YouTube ID | `dQw4w9WgXcQ` |
| Titre | `Test recette - video IA no-code` |
| Description | `Video de test pour verifier la creation et la mise a jour du catalogue.` |
| Catégorie | `formations` |
| Date de publication | `2026-04-23T08:00:00.000Z` |
| Durée en secondes | `1260` |
| Vidéo de formation | coché |
| Réservée aux membres | coché |

### 5.8 Utilisateurs `/admin/users`

À vérifier :

- la liste des utilisateurs s'affiche
- la mise à jour de rôle fonctionne
- la mise à jour de statut fonctionne

Scénario recommandé :

- passer `invitee@cercle1000.local` de `member_free` à `member_premium`
- puis le remettre à `member_free`

### 5.9 Contenus publics `/admin/content`

À vérifier :

- création ou mise à jour d'un contenu `SiteContent`
- réaffichage dans la liste

Données de test :

| Champ | Valeur |
|---|---|
| Titre | `Bloc test recette homepage` |
| Slug | `bloc-test-recette-homepage` |
| Type | `hero` |
| Audience | `public` |
| Statut | `published` |
| Ordre | `10` |
| Contenu | `Contenu de test pour verifier l'enregistrement des contenus publics.` |

### 5.10 Formations legacy `/admin/courses`

À vérifier :

- création d'un cours
- affichage dans la liste

Données de test :

| Champ | Valeur |
|---|---|
| Titre | `Automatiser sa veille IA` |
| Slug | `automatiser-sa-veille-ia` |
| Niveau | `intermediaire` |
| Audience tags | `consultant,entrepreneur` |
| Politique d'accès | `member` |
| Statut | `published` |
| Résumé | `Parcours de test pour structurer une veille IA simple et réplicable.` |

### 5.11 Ressources legacy `/admin/resources`

À vérifier :

- création d'une ressource
- affichage dans la liste

Données de test :

| Champ | Valeur |
|---|---|
| Titre | `Checklist veille IA hebdomadaire` |
| Slug | `checklist-veille-ia-hebdo` |
| Type de ressource | `checklist` |
| Format | `pdf` |
| Politique d'accès | `member` |
| Tags métiers | `consultant,manager` |
| Tags thématiques | `veille,productivite` |
| Asset URL | `/downloads/checklist-veille-ia-hebdo.pdf` |
| Statut | `published` |

### 5.12 Offres legacy `/admin/offers`

À vérifier :

- création d'une offre
- affichage dans la liste

Données de test :

| Champ | Valeur |
|---|---|
| Nom | `Masterclass Recette Test` |
| Slug | `masterclass-recette-test` |
| Type d'offre | `one_shot` |
| Montant | `15000` |
| Devise | `XOF` |
| Fréquence | `` |
| Pays cible | `CI` |
| Statut | `published` |
| Description | `Offre de test pour valider le formulaire admin des offres.` |

### 5.13 Événements `/admin/events`

À vérifier :

- création d'un événement
- présence dans la liste

Données de test :

| Champ | Valeur |
|---|---|
| Titre | `Atelier test recette IA` |
| Slug | `atelier-test-recette-ia` |
| Résumé | `Atelier de recette pour valider la création d'un événement.` |
| Description | `Session de test avec agenda, intervenants et politique d'acces.` |
| Type d'événement | `atelier` |
| Politique d'accès | `member` |
| Début ISO | `2026-06-10T18:30:00.000Z` |
| Fin ISO | `2026-06-10T20:00:00.000Z` |
| Ouverture inscriptions ISO | `2026-06-01T08:00:00.000Z` |
| Fermeture inscriptions ISO | `2026-06-10T16:00:00.000Z` |
| Capacité | `25` |
| Type de lieu | `online` |
| Lieu / lien | `Zoom Test` |
| Replay URL | `/replays/atelier-test-recette-ia` |
| Agenda | `Ouverture | Introduction et objectifs` puis `Cas pratique | Mise en situation` |
| Intervenantes | `Aminata Konate | Host | Anime la session de test` |
| Statut | `published` |

### 5.14 Détail événement `/admin/events/[eventSlug]`

À vérifier :

- mise à jour d'un événement existant
- modification du roster
- passage d'un inscrit en `confirmed`, `waitlisted`, `cancelled`, `attended`, `missed`

Données de test roster :

| Champ | Valeur |
|---|---|
| Statut | `attended` |
| Raison | `Présence confirmée lors de la session de recette.` |

### 5.15 Communauté `/admin/community`

À vérifier :

- les métriques de communauté s'affichent
- la file de modération se charge
- masquer/restaurer fonctionne

Données de test modération :

| Champ | Valeur |
|---|---|
| Raison | `Test de moderation pendant la recette fonctionnelle.` |

### 5.16 Parrainage `/admin/referrals`

À vérifier :

- création d'une règle
- rapport visible
- ajustement manuel fonctionnel

Données de test règle :

| Champ | Valeur |
|---|---|
| Nom | `Regle recette test` |
| Description | `Regle de test pour la recette du module parrainage.` |
| Portée offre | `*` |
| Statut | `active` |
| Bénéfice parrain | `growth_credit` |
| Valeur parrain | `Credit test recette` |
| Bénéfice filleul | `welcome_bonus` |
| Valeur filleul | `Bonus test recette` |
| Politique de reversal | `revoke_on_refund` |

Données de test ajustement :

| Champ | Valeur |
|---|---|
| ID parrainage | utiliser un ID existant du tableau |
| ID récompense | laisser vide au premier test |
| Cible | `referral` |
| Action | `revoke` |
| Raison | `Test d'ajustement manuel en recette.` |

### 5.17 Blog admin `/admin/blog`

À vérifier :

- la page s'affiche
- le bloc d'information est visible

Important :

- cette page est actuellement **informative uniquement**

---

## 6. Données de test rapides prêtes à copier

## 6.1 Compte inscription

```text
Prenom: Koffi
Nom: Mensah
Email: koffi.mensah.test+01@example.com
Mot de passe: Test1234!
Pays: Ghana
Profession: Consultant
Niveau en IA: Debutant
Objectif principal: Automatiser ma veille et creer des supports clients
Langue preferee: fr
Code de parrainage: AWA2026A
```

## 6.2 Newsletter

```text
Nom: Awa Test
Email: newsletter.test+01@example.com
Consentement: true
```

## 6.3 Candidature

```text
Prenom: Idriss
Nom: Mensah
Email: idriss.candidature+01@example.com
Pays: Benin
Ville: Porto-Novo
Profession: Etudiant
Niveau d'etudes: Licence
Motivation: Je veux apprendre l'IA pour ne pas rester spectateur de la transformation en cours, améliorer mes méthodes de travail et créer des projets utiles dans mon environnement.
Usage des formations: Je compte utiliser les formations pour automatiser mes recherches, produire de meilleurs supports, structurer mes idées et aider une association locale à mieux travailler.
Impact communauté: Je veux transmettre ce que j'apprendrai à d'autres jeunes, organiser de petites initiations locales et montrer des usages concrets de l'IA dans notre quotidien.
```

## 6.4 Post communauté

```text
Titre: Comment utilisez-vous l'IA pour structurer votre veille hebdomadaire ?
Message: Je cherche une méthode simple pour filtrer les vraies nouveautés et éviter le bruit. Quels prompts ou routines utilisez-vous ?
Topic: productivite-ia
```

## 6.5 Réponse communauté

```text
Je recommande une revue hebdomadaire avec trois rubriques : nouveauté, impact métier, action concrète. Commencez petit et gardez un format fixe.
```

## 6.6 Vidéo admin

```text
YouTube ID: dQw4w9WgXcQ
Titre: Test recette - video IA no-code
Description: Video de test pour verifier la creation et la mise a jour du catalogue.
Categorie: formations
PublishedAt: 2026-04-23T08:00:00.000Z
DurationSeconds: 1260
isFormation: true
isMembersOnly: true
```

## 6.7 Événement admin

```text
Titre: Atelier test recette IA
Slug: atelier-test-recette-ia
Resume: Atelier de recette pour valider la creation d'un evenement.
Description: Session de test avec agenda, intervenants et politique d'acces.
Type evenement: atelier
Politique acces: member
Debut ISO: 2026-06-10T18:30:00.000Z
Fin ISO: 2026-06-10T20:00:00.000Z
Ouverture inscriptions ISO: 2026-06-01T08:00:00.000Z
Fermeture inscriptions ISO: 2026-06-10T16:00:00.000Z
Capacite: 25
Type de lieu: online
Lieu: Zoom Test
Replay URL: /replays/atelier-test-recette-ia
Agenda:
Ouverture | Introduction et objectifs
Cas pratique | Mise en situation
Intervenantes:
Aminata Konate | Host | Anime la session de test
Statut: published
```

---

## 7. Points à signaler pendant la recette

Remonter explicitement si vous observez l'un de ces cas :

- redirection incorrecte entre pages publiques
- route membre ou admin accessible sans authentification
- formulaire qui semble soumettre mais ne modifie rien alors qu'il devrait persister
- message de toast absent ou incohérent
- données seed non visibles après migration/seed
- badge d'accès premium incohérent
- statuts d'événement ou de paiement incohérents après action

## 8. Éléments actuellement surtout visuels ou partiellement branchés

Ces pages/composants doivent être testés, mais avec une attente adaptée :

- `/contact` : formulaire surtout visuel
- `/parametres` : formulaire surtout visuel
- `/lessons/[lessonId]` section `Notes rapides` : visuelle uniquement
- `/admin/blog` : page informative

## 9. Validation minimale avant clôture de recette

Checklist finale :

- inscription OK
- vérification email OK
- connexion OK
- candidature OK
- newsletter OK
- front public OK
- dashboard membre OK
- progression formation/leçon OK
- communauté OK
- événements membre OK
- paiement sandbox OK
- certificats OK
- admin candidatures OK
- admin membres/export OK
- admin vidéos OK
- admin newsletter OK
- admin users OK
- admin contenus/cours/ressources/offres OK
- admin événements/roster OK
- admin communauté OK
- admin referrals OK
