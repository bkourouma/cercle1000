# Guide utilisateur et workflow bout en bout - Cercle1000

Derniere validation locale : 8 mai 2026  
Environnement : `http://localhost:3001`  
Objectif : disposer d'un scenario coherent, lisible et relie entre les comptes admin, membre et membre premium afin de comprendre l'application de bout en bout.

## 1. Comptes de reference

Ces comptes sont crees ou remis a jour par `npm run seed:workflow`.

| Role | Email | Mot de passe | Statut attendu | Utilisation |
| --- | --- | --- | --- | --- |
| Administrateur | `admin@cercle1000.local` | `Admin123!` | actif, admin | Piloter les menus de la console, valider les operations, lire la tracabilite. |
| Membre | `awa.traore@cercle1000.local` | `Membre2026!` | membre approuve, numero `#1001` | Parcours membre gratuit : cours, ressources, communaute, evenement confirme, parrainage. |
| Membre premium | `mariam.doumbia@cercle1000.local` | `Premium2026!` | membre premium approuve, numero `#1002` | Parcours premium : paiement confirme, droit premium actif, certificat, replays et historique. |

Autres profils metier ajoutes pour alimenter les listes : Salimata Kone, Yacouba Ouedraogo, Fatou Ndiaye et Ibrahim Sow.

## 2. Scenario bout en bout

1. Awa Traore et Mariam Doumbia ont chacune une candidature complete et approuvee.
2. L'admin voit les candidatures, les membres, les utilisateurs, les notifications d'activite et les decisions.
3. Awa devient membre gratuit : elle accede au tableau de bord, aux cursus membres, aux ressources, a la communaute et a l'atelier "Cadrage Pilote IA".
4. Mariam devient membre premium : son paiement "Cercle Premium Mensuel" est confirme, un droit premium est actif, elle a une inscription premium et un certificat.
5. Le workflow relie les deux comptes : Awa parraine Mariam, le parrainage est qualifie, les recompenses sont accordees et visibles cote admin/membre.
6. La communaute contient des publications, reponses et actions de moderation qui donnent une lecture operationnelle du fil.
7. Les contenus, offres, evenements, cours, supports, videos, ressources, articles et abonnes newsletter sont tous peuples avec au moins 5 entrees metier.

## 3. Donnees injectees par menu admin

| Menu admin | Quantite validee | Donnees principales |
| --- | ---: | --- |
| `/admin` Tableau de bord | agregats alimentes | revenus, membres, progression, inscriptions, parrainage, activite recente. |
| `/admin/candidatures` | 5 | Awa approuvee, Mariam approuvee, Salimata approuvee, Nadine en attente, Koffi refuse. |
| `/admin/membres` | 7 | Admin + 6 profils membres/ambassadeur avec numeros de promotion coherents. |
| `/admin/users` | 7 | Admin, Awa, Mariam, Salimata, Yacouba, Fatou, Ibrahim. |
| `/admin/community` | 5 publications, 8 reponses, 5 moderations | routines IA, gouvernance, veille prix, plans d'action, formation equipe. |
| `/admin/referrals` | 5 regles, 5 attributions | Page admin disponible par URL directe mais masquee du menu lateral. Awa -> Mariam qualifie, Mariam -> Salimata en attente, Yacouba -> Fatou annule, Fatou -> Ibrahim qualifie, Salimata -> Awa revoque. |
| `/admin/videos` | 5 | Fondations IA, prompts vente, veille marche, gouvernance PME, interview vendre avec IA. |
| `/admin/curriculum` | 6 cursus | Fondations IA, Prompts commerciaux, Automatisation veille, Gouvernance IA, Lancement pilote IA, Decision strategique IA premium. |
| `/admin/courses` | 5 supports | PDF fondations, slides prompt vente, guide gouvernance, deck veille, fiche evaluation pilote. |
| `/admin/content` | 5 contenus de site | hero, admission, FAQ premium, membre du mois, annonce cohorte mai. |
| `/admin/blog` | 5 articles | strategie IA PME, routines prompt, gouvernance, formation equipe, ROI pilote. |
| `/admin/resources` | 5 ressources bibliotheque | checklist audit, canevas pilote, prompts vente, politique IA, tableau veille. |
| `/admin/newsletter` | 5 abonnes | 3 confirmes, 1 en attente, 1 desinscrit. |
| `/admin/offers` | 5 offres | Essentiel gratuit, Premium mensuel, Premium annuel, Billet masterclass, Pack PME. |
| `/admin/events` | 5 evenements | atelier pilote, masterclass premium, clinique prompts, replay pilotes, permanence mentorat. |

## 4. Donnees detaillees du workflow

### Candidatures

| Candidat | Email | Decision | Commentaire admin |
| --- | --- | --- | --- |
| Awa Traore | `awa.traore@cercle1000.local` | approuvee | Admission membre, besoin clair autour de l'atelier textile. |
| Mariam Doumbia | `mariam.doumbia@cercle1000.local` | approuvee | Admission puis upgrade premium apres paiement confirme. |
| Salimata Kone | `salimata.kone@cercle1000.local` | approuvee | Profil cooperative, recommandation parcours debutant. |
| Nadine Houessou | `nadine.houessou@cercle1000.local` | en attente | Entretien de clarification planifie. |
| Koffi Amouzou | `koffi.amouzou@cercle1000.local` | refusee | Objectif trop large, invitation a recandidater. |

### Offres et paiements

| Offre | Prix | Statut | Lien workflow |
| --- | ---: | --- | --- |
| Adhesion Cercle Essentiel | 0 XOF | publiee | Droit membre pour Awa. |
| Cercle Premium Mensuel | 25 000 XOF | publiee | Paiement confirme de Mariam. |
| Cercle Premium Annuel | 250 000 XOF | publiee | Paiement confirme de Yacouba. |
| Billet Masterclass Productivite IA | 15 000 XOF | publiee | Paiement Awa en attente. |
| Pack PME Pilote IA | 450 000 XOF | publiee | Paiement confirme de Fatou. |

### Cours, progression et certificat

| Compte | Progression | Certificat |
| --- | --- | --- |
| Awa Traore | Fondations IA a 45%, Prompts commerciaux a 20% | Aucun certificat encore emis. |
| Mariam Doumbia | Fondations IA et Prompts commerciaux completes | `C1000-MD-2026-001`, fichier `/downloads/certificat-mariam-fondations-ia.pdf`. |
| Yacouba Ouedraogo | Automatisation de veille complete | `C1000-YO-2026-001`, fichier `/downloads/certificat-yacouba-veille-ia.pdf`. |

### Cursus premium ajoute - Intelligence artificielle

| Champ | Valeur |
| --- | --- |
| Page admin | `/admin/curriculum` |
| Titre | Intelligence artificielle pour la decision strategique |
| Slug | `intelligence-artificielle-decision-strategique-premium` |
| Acces | `premium` |
| Statut | publie |
| Niveau | avance |
| Objectif pedagogique | Transformer un probleme strategique en analyse assistee par l'IA, construire une note de decision fiable et securiser la validation humaine. |
| Module | Parcours decisionnel premium |
| Politique de progression | `premium_sequential` |
| Certification | Toutes les lecons terminees, score minimum 80%. |

Parcours compose dans l'ordre :

| Ordre | Element | Objectif |
| ---: | --- | --- |
| 0 | Diagnostiquer une decision strategique avec l'IA | Identifier une decision a fort enjeu, formuler la question, separer faits, hypotheses et inconnues, puis cadrer les criteres de qualite. |
| 1 | Structurer les informations et les criteres d'analyse | Organiser les donnees, distinguer signaux faibles et informations verifiees, ponderer les criteres et preparer un brief IA exploitable. |
| 2 | Construire une analyse IA fiable et verifiable | Generer des scenarios, cartographier les risques, comparer les options et documenter les sources de doute avec verification humaine. |
| 3 | Rediger une note de decision executive | Transformer l'analyse en recommandation claire : contexte, options ecartees, choix recommande, risques residuels, prochaines actions et indicateurs. |

### Evenements et inscriptions

| Evenement | Acces | Statut utilisateur |
| --- | --- | --- |
| Atelier Cadrage Pilote IA | membre | Awa confirmee, Fatou en liste d'attente. |
| Masterclass Productivite IA Premium | premium | Mariam confirmee. |
| Clinique Prompts Commerciaux | membre | Salimata confirmee. |
| Retour d'experience Pilotes IA | premium replay | Yacouba a participe, replay publie. |
| Permanence Mentorat IA | membre | disponible pour la cohorte. |

## 5. Commentaire des pages

### Pages publiques

| Page | Commentaire utilisateur |
| --- | --- |
| `/` | Point d'entree public : presente la promesse du Cercle et oriente vers candidature, offres et contenus. |
| `/cercle` | Explique l'identite du programme et sa logique communautaire. |
| `/programme` et `/program` | Detaille le parcours pedagogique et la progression attendue. |
| `/offres`, `/offers`, `/pricing`, `/tarifs` | Presente les offres commerciales et les niveaux d'acces. |
| `/videos` | Catalogue public des videos, avec contenus libres et apercu des formations. |
| `/masterclasses` | Liste les masterclass a venir, les replays disponibles et les archives. |
| `/evenements` et `/events` | Vue publique des rendez-vous du programme. |
| `/blog` et `/blog/[slug]` | Articles editoriaux pour expliquer usages, strategie, gouvernance et ROI. |
| `/faq` | Repond aux questions de comprehension avant inscription. |
| `/contact` | Canal de contact pour prospects, partenaires ou support. |
| `/inscription` et `/signup` | Creation de compte, eventuellement avec code de parrainage. |
| `/connexion` et `/signin` | Connexion des comptes existants, redirection selon le role. |
| `/verification` | Page de confirmation d'email. |
| `/forgot-password` et `/mot-de-passe-oublie` | Demande de reinitialisation de mot de passe. |

### Console administrateur

| Page | Commentaire utilisateur |
| --- | --- |
| `/admin` | Vue de pilotage globale : indicateurs, revenus, progression, moderation, newsletter et activite recente. |
| `/admin/candidatures` | Traite les admissions : lire motivation, impact, plan d'usage et enregistrer la decision. |
| `/admin/membres` | Liste les membres approuves avec numero, pays, promotion, statut et role. |
| `/admin/users` | Gere les acces : role, statut du compte, droits actifs et informations principales. |
| `/admin/community` | Suit la sante communautaire : volumes, contributeurs, reponses et moderation. |
| `/admin/referrals` | Page admin masquee du menu lateral. Elle reste utile en acces direct pour configurer les regles de parrainage, suivre qualifications, recompenses et ajustements. |
| `/admin/videos` | Ajoute et controle les videos du catalogue, leur categorie et leur niveau d'acces. |
| `/admin/curriculum` | Compose les cursus en ordonnant videos, ressources, supports et contenus. |
| `/admin/courses` | Gere les supports PDF/PowerPoint rattaches aux formations. |
| `/admin/content` | Pilote les blocs publics : hero, FAQ, annonces, contenus editoriaux. |
| `/admin/blog` | Cree, modifie, publie ou archive les articles du blog. |
| `/admin/resources` | Publie les ressources texte, fichier ou lien visibles dans l'espace membre. |
| `/admin/newsletter` | Suit les abonnes locaux ou Kit et prepare les brouillons newsletter. |
| `/admin/offers` | Cree les offres commerciales et leurs conditions de prix/acces. |
| `/admin/events` | Cree les evenements et donne acces a la gestion operationnelle. |
| `/admin/events/[eventSlug]` | Detail operationnel : roster, confirmations, liste d'attente, attendance et replay. |

### Espace membre et premium

| Page | Commentaire utilisateur |
| --- | --- |
| `/dashboard` | Accueil personnalise : progression, notifications, actions et resume membre. |
| `/courses` et `/mes-cours` | Catalogue des cursus disponibles selon l'acces du membre. |
| `/courses/[courseSlug]` | Detail d'un cursus : progression pedagogique, lecons et ressources rattachees. |
| `/formations` | Vue video orientee apprentissage, avec formations gratuites et membres. |
| `/library` et `/ressources` | Bibliotheque de ressources pratiques, filtres par niveau d'acces et format. |
| `/library/[resourceSlug]` et `/ressources/[resourceSlug]` | Detail d'une ressource : contenu texte, lien ou document. |
| `/communaute` | Feed communautaire : publier, repondre, suivre les discussions et mentions. |
| `/evenements-membre` | Liste des evenements accessibles, inscriptions et replays. |
| `/evenements-membre/[eventSlug]` | Detail d'un evenement : statut d'inscription, agenda, intervenants, replay. |
| `/billing` | Mise en avant des avantages premium et chemin vers les offres. |
| `/billing/history` | Historique des transactions, confirmations et recus. |
| `/notifications` | Centre d'activite : admission, paiement, evenement, communaute, certificat. |
| `/referrals` | Partage du code de parrainage, suivi des filleuls et recompenses. |
| `/certificates` et `/certifications` | Certifications disponibles et certificats emis. |
| `/offres-membre` | Offres accessibles depuis l'espace connecte, notamment premium. |
| `/parametres` | Profil membre : informations personnelles, pays, profession, objectif et langue. |

## 6. Tracabilite technique

Fichiers ajoutes ou modifies pour ce workflow :

| Fichier | Role |
| --- | --- |
| `scripts/seed-end-to-end-workflow.ts` | Injecte le jeu de donnees metier de bout en bout. |
| `scripts/verify-end-to-end-workflow.ts` | Ouvre des sessions isolees et verifie les pages admin, membre et premium. |
| `scripts/add-intelligence-premium-curriculum.ts` | Ajoute le cursus premium "Intelligence artificielle pour la decision strategique" et sa trace admin. |
| `package.json` | Ajoute les commandes `seed:workflow` et `verify:workflow`. |
| `docs/guide-workflow-bout-en-bout-cercle1000.md` | Guide utilisateur, donnees et commentaires de pages. |

Commandes executees :

```bash
npm run seed:workflow
npm run verify:workflow
.\node_modules\.bin\tsx.cmd scripts\add-intelligence-premium-curriculum.ts
```

Resultats de peuplement :

| Donnee | Total |
| --- | ---: |
| Utilisateurs | 7 |
| Candidatures | 5 |
| Videos | 5 |
| Cursus | 6 |
| Ressources totales | 10 |
| Supports de formation | 5 |
| Ressources bibliotheque | 5 |
| Articles de blog | 5 |
| Offres | 5 |
| Evenements | 5 |
| Parrainages | 5 |
| Newsletter | 5 abonnes |

Verification fonctionnelle :

| Compte | Redirection apres connexion | Pages verifiees |
| --- | --- | ---: |
| Admin | `/admin` | 16 pages admin, toutes en HTTP 200. |
| Awa membre | `/dashboard` | 20 pages membre/detail, toutes en HTTP 200. |
| Mariam premium | `/dashboard` | 20 pages premium/detail, toutes en HTTP 200. |

Pages publiques controlees en HTTP 200 : `/`, `/cercle`, `/programme`, `/program`, `/offres`, `/offers`, `/pricing`, `/tarifs`, `/videos`, `/masterclasses`, `/evenements`, `/events`, `/blog`, `/faq`, `/contact`, `/inscription`, `/signup`, `/connexion`, `/signin`, `/verification`, `/forgot-password`, `/mot-de-passe-oublie`.

Note de verification : le navigateur integre Codex n'etait pas disponible dans cette session. La validation de connexion a donc ete effectuee avec Playwright local en utilisant Chrome installe sur Windows, avec un contexte de navigation separe par compte.
