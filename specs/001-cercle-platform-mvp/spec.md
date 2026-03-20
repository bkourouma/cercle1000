# Feature Specification: MVP de la plateforme web Le Cercle des 1000

**Feature Branch**: `[001-cercle-platform-mvp]`  
**Created**: 2026-03-20  
**Status**: Draft  
**Input**: User description: "Créer le MVP de la plateforme web Le Cercle des 1000 pour acquisition, espace membre, formations, ressources, paiements et administration."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Convertir un visiteur en membre (Priority: P1)

Un visiteur decouvre le programme, comprend la proposition de valeur, consulte les contenus gratuits et s'inscrit pour rejoindre l'espace membre.

**Why this priority**: Sans acquisition et inscription, la plateforme ne peut ni construire son audience ni alimenter les usages formation et monetisation.

**Independent Test**: Ce parcours est testable en partant d'un visiteur non connecte qui arrive sur le site public, choisit une offre gratuite, cree son compte et accede a son tableau de bord.

**Acceptance Scenarios**:

1. **Given** un visiteur arrive sur la page d'accueil, **When** il consulte le programme et les appels a l'action, **Then** il comprend la promesse du programme et peut acceder a une page d'inscription ou d'offre en un minimum d'etapes.
2. **Given** un visiteur remplit le formulaire d'inscription avec des informations valides, **When** son inscription est soumise, **Then** son compte membre gratuit est cree et il peut acceder a son espace membre.
3. **Given** un visiteur ou membre gratuit tente d'ouvrir un contenu reserve, **When** il atteint une limite d'acces, **Then** il voit clairement les benefices de l'offre correspondante et l'action a entreprendre pour continuer.

---

### User Story 2 - Suivre une formation et sa progression (Priority: P1)

Un membre consulte le catalogue de formations, commence un parcours, suit des lecons, telecharge des ressources autorisees et voit sa progression se mettre a jour.

**Why this priority**: La valeur centrale du programme repose sur la capacite a apprendre, appliquer et mesurer l'avancement dans un parcours simple et motivant.

**Independent Test**: Ce parcours est testable avec un membre qui accede a son tableau de bord, ouvre une formation, complete une lecon et confirme que sa progression et son historique sont visibles.

**Acceptance Scenarios**:

1. **Given** un membre dispose d'au moins une formation accessible, **When** il ouvre son tableau de bord, **Then** il voit ses formations en cours, sa progression globale et les contenus recents ou recommandes.
2. **Given** un membre ouvre une lecon accessible, **When** il termine la lecon et la marque comme terminee, **Then** sa progression est mise a jour et le prochain contenu debloquable devient visible selon les regles du parcours.
3. **Given** un membre recherche une ressource liee a son metier ou a son niveau, **When** il utilise la recherche et les filtres de la bibliotheque, **Then** il trouve des ressources pertinentes avec leurs conditions d'acces.

---

### User Story 3 - Acheter une offre et debloquer des acces premium (Priority: P2)

Un membre choisit une offre payante, effectue son paiement, obtient l'activation de ses droits et retrouve l'historique de ses achats dans son espace.

**Why this priority**: La monetisation progressive est un objectif explicite du programme et conditionne la viabilite du modele economique.

**Independent Test**: Ce parcours est testable avec un membre gratuit qui selectionne une offre payante, complete un paiement valide et verifie que ses nouveaux acces ainsi que la preuve d'achat sont disponibles.

**Acceptance Scenarios**:

1. **Given** un membre selectionne une offre payante disponible, **When** son paiement est confirme, **Then** ses nouveaux droits d'acces sont actives automatiquement et son historique de transaction est mis a jour.
2. **Given** un membre commence un paiement mais celui-ci echoue ou est annule, **When** le resultat est connu, **Then** aucun acces premium n'est accorde et le membre recoit un message clair lui permettant de reessayer.
3. **Given** un membre eligibile a un evenement payant ou a une formation premium, **When** son achat est termine, **Then** l'inscription ou l'acces associe apparait dans son espace membre sans action manuelle supplementaire.

---

### User Story 4 - Administrer les contenus, les offres et les membres (Priority: P3)

Un administrateur gere les pages publiques, les formations, les ressources, les evenements, les offres commerciales et les comptes membres depuis un back-office unique.

**Why this priority**: Le MVP doit pouvoir evoluer sans intervention constante d'une equipe technique, sinon les operations editoriales et commerciales seront bloquees.

**Independent Test**: Ce parcours est testable avec un administrateur qui cree ou met a jour un contenu, publie une offre, consulte un membre puis ajuste ses droits ou son statut.

**Acceptance Scenarios**:

1. **Given** un administrateur cree ou modifie une page, une formation, une ressource ou une offre, **When** il la publie, **Then** le contenu devient visible a la bonne audience sur les espaces publics ou membres.
2. **Given** un administrateur consulte la fiche d'un membre, **When** il ouvre son detail, **Then** il voit son plan, son historique d'achats, sa progression et son statut d'acces.
3. **Given** un administrateur change le niveau d'acces ou le statut d'un membre, **When** la modification est enregistree, **Then** les droits du membre sont appliques de facon coherente sur ses parcours et contenus accessibles.

### Edge Cases

- Un membre gratuit tente d'acceder a un contenu premium ou a un evenement reserve sans disposer du bon droit d'acces.
- Un paiement est confirme apres une interruption du parcours d'achat et le systeme doit eviter de creer des acces ou des transactions en double.
- Un evenement atteint sa capacite maximale pendant l'inscription d'un membre.
- Une formation ou une ressource mise en avant sur le site public est depubliee ou retiree apres avoir ete referencee ailleurs.
- Un membre reprend son parcours apres une longue inactivite et doit retrouver un etat de progression coherent.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Le site MUST presenter clairement la mission du programme, les publics cibles, les benefices attendus et des appels a l'action vers l'inscription, les offres et les contenus gratuits.
- **FR-002**: Les visiteurs MUST pouvoir parcourir les pages publiques principales, y compris la presentation du programme, les formations, les ressources gratuites, le blog, les evenements, les tarifs, la FAQ et le contact.
- **FR-003**: Le site MUST permettre la captation de nouveaux contacts via l'inscription membre et l'acces a des contenus gratuits ou informatifs.
- **FR-004**: Le systeme MUST gerer au minimum les niveaux d'acces suivants: visiteur, membre gratuit, membre premium et administrateur.
- **FR-005**: Les utilisateurs MUST pouvoir creer un compte, confirmer leur inscription, se connecter, se deconnecter et recuperer l'acces a leur compte en cas d'oubli.
- **FR-006**: Les membres MUST pouvoir renseigner et mettre a jour leur profil avec leur identite, leur pays, leur profession, leur niveau en IA, leur objectif principal, leur langue preferee et des informations de contact optionnelles.
- **FR-007**: Le tableau de bord membre MUST afficher un resume des formations en cours, de la progression globale, des derniers contenus consultes, des recommandations de suite, des notifications et des certificats obtenus.
- **FR-008**: Le systeme MUST proposer un catalogue de formations consultable avec des filtres par niveau, metier, theme et type d'acces.
- **FR-009**: Les membres MUST pouvoir consulter le detail d'une formation, voir sa structure pedagogique et identifier avant ouverture les contenus gratuits, reserves ou encore verrouilles.
- **FR-010**: Les membres MUST pouvoir suivre des lecons, consulter les contenus associes et telecharger les ressources autorisees depuis une formation ou depuis la bibliotheque.
- **FR-011**: Le systeme MUST enregistrer la progression des membres par lecon, module et parcours, et conserver leur historique d'activite entre les sessions.
- **FR-012**: Le systeme MUST gerer des regles de deblocage progressif afin que certains modules ou contenus ne deviennent accessibles qu'apres validation des etapes precedentes.
- **FR-013**: Le systeme MUST fournir une bibliotheque de ressources avec recherche texte, filtres par metier et type de ressource, favoris et historique de consultation ou de telechargement.
- **FR-014**: Le site MUST proposer un espace editorial public avec articles categorises, information d'auteur, contenus lies et pages optimisables pour la decouverte du programme.
- **FR-015**: Le systeme MUST offrir une communaute de base comprenant des annonces officielles, des liens vers les espaces communautaires externes et des interactions simples sur les contenus autorises.
- **FR-016**: Les membres MUST pouvoir consulter les evenements disponibles, voir leur format, leur date, leur capacite et leur condition d'acces, puis s'y inscrire lorsqu'ils sont eligibles.
- **FR-017**: Le systeme MUST presenter un catalogue d'offres couvrant au minimum un acces gratuit, un abonnement recurrent, un achat unique de formation et un evenement payant.
- **FR-018**: Les membres MUST pouvoir finaliser un paiement avec les moyens de paiement pris en charge pour leur contexte geographique et recevoir une confirmation claire du resultat.
- **FR-019**: Le systeme MUST activer automatiquement les acces associes a un paiement confirme, conserver l'historique des transactions et rendre disponible une preuve d'achat telechargeable.
- **FR-020**: Le systeme MUST prendre en charge des codes promotionnels soumis a des regles de validite et d'utilisation clairement definies.
- **FR-021**: Le systeme MUST attribuer un certificat telechargeable aux membres qui valident un parcours eligibile et associer a chaque certificat une reference unique verifiable.
- **FR-022**: Le systeme MUST notifier les membres des etapes importantes de leur parcours, notamment l'inscription, le paiement, le deblocage de contenu, les rappels d'evenements, la disponibilite d'un certificat et la publication de nouvelles ressources pertinentes.
- **FR-023**: Les administrateurs MUST pouvoir creer, modifier, publier, depublier et organiser les pages publiques, formations, lecons, ressources, offres, articles, FAQ, temoignages et evenements.
- **FR-024**: Les administrateurs MUST pouvoir rechercher, filtrer, consulter, activer, suspendre et ajuster le niveau d'acces des membres tout en conservant un historique d'activite exploitable.
- **FR-025**: Les administrateurs MUST pouvoir consulter des indicateurs de pilotage portant sur les inscriptions, les membres payants, les revenus, la completion des formations, les contenus les plus consultes et les evenements a venir.

### Key Entities *(include if feature involves data)*

- **Member Account**: Represente une personne inscrite avec son statut d'acces, ses informations de connexion et son rattachement a un role.
- **Member Profile**: Reunit les informations personnelles, contextuelles et pedagogiques qui servent a personnaliser l'experience du membre.
- **Offer**: Definie une formule commerciale ou gratuite avec sa promesse, son perimetre d'acces, ses conditions d'eligibilite et sa tarification.
- **Access Entitlement**: Represente les droits actifs d'un membre sur des contenus, evenements ou services a la suite d'une inscription, d'un achat ou d'un ajustement administratif.
- **Learning Path**: Organise un parcours de formation en niveaux, modules et lecons, avec ses conditions de progression et de certification.
- **Resource Item**: Designe un contenu pratique telechargeable ou consultable, classe par type, theme, metier et niveau d'acces.
- **Event Registration**: Associe un membre a un evenement avec son statut d'inscription, ses conditions d'acces et sa participation.
- **Payment Transaction**: Represente une tentative ou une validation d'achat liee a une offre, un evenement ou une formation.
- **Certificate**: Atteste qu'un membre a valide un parcours et contient sa reference unique, son statut et son justificatif telechargeable.
- **Content Asset**: Reunit les pages publiques, articles, FAQ, temoignages et autres contenus administrables visibles sur le site.

## Assumptions & Scope Boundaries

- Le MVP couvre en priorite le site public, l'inscription, l'espace membre, le catalogue de formations, l'acces a des ressources, au moins une offre payante, les evenements essentiels et un back-office administrateur de base.
- La communaute du MVP reste volontairement simple: annonces officielles, relais vers des groupes externes et interactions legeres; un forum interne avance, la gamification et les defis communautaires sont hors perimetre initial.
- Le programme ambassadeur n'est pas inclus dans le perimetre du MVP initial au-dela d'une eventuelle communication publique; son suivi detaille et les commissions complexes relevent d'une phase ulterieure.
- Le lancement initial prevoit au minimum une offre gratuite, une offre payante, un premier ensemble de contenus gratuits, un premier parcours premium et un nombre limite d'evenements administrables.
- Les regles d'acces sont determinees par le role du membre et par ses droits actifs; les exceptions complexes, les traitements manuels de masse et les workflows commerciaux avances sont hors perimetre du MVP.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Lors de tests utilisateurs, 90% des nouveaux visiteurs identifient le prochain appel a l'action pertinent depuis la page d'accueil en moins de 30 secondes.
- **SC-002**: Au moins 90% des utilisateurs pilotes parviennent a creer un compte et acceder a leur tableau de bord du premier coup en moins de 3 minutes.
- **SC-003**: Au moins 85% des membres pilotes peuvent demarrer une formation, terminer une lecon et constater la mise a jour de leur progression sans assistance.
- **SC-004**: 95% des achats valides declenchent l'activation du bon niveau d'acces et la mise a disposition d'une preuve d'achat en moins de 5 minutes.
- **SC-005**: Un administrateur forme peut publier ou mettre a jour une formation, une ressource ou une offre en moins de 10 minutes sans intervention technique.
- **SC-006**: Pendant la phase pilote, au moins 90% des taches prioritaires realisees depuis mobile aboutissent sans abandon lie a une comprehension insuffisante du parcours.
