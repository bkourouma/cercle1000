# Guide d'implementation Kit - Newsletter Cercle1000

Derniere mise a jour : 7 mai 2026  
Integration cible : Kit API v4 avec `https://api.kit.com/v4`

## 1. Etat actuel dans l'application

L'application est deja preparee pour Kit :

| Zone | Fichier | Role |
| --- | --- | --- |
| Client Kit API v4 | `lib/newsletter/kit.ts` | Appels `/account`, `/forms`, `/forms/{form_id}/subscribers`, `/broadcasts`. |
| Service newsletter | `lib/newsletter/service.ts` | Bascule automatiquement entre mode local et mode Kit selon les variables d'environnement. |
| API publique | `app/api/newsletter/subscribe/route.ts` | Recoit les inscriptions depuis les formulaires publics et les envoie a Kit si configure. |
| Formulaire public | `components/forms/newsletter-form.tsx` | Formulaire visible sur la home, blog, cercle, masterclasses, videos et footer. |
| Console admin | `app/(admin)/admin/newsletter/page.tsx` | Affiche l'etat de connexion Kit, les formulaires, les abonnes et permet de creer un brouillon. |

Si `KIT_API_KEY` et `KIT_NEWSLETTER_FORM_ID` sont absents, l'application continue en mode local. Des qu'ils sont presents, les inscriptions passent par Kit.

## 2. Recuperer les informations dans Kit

### API key v4

1. Connecte-toi a `https://app.kit.com`.
2. Va dans les parametres de ton compte.
3. Ouvre la section developpeur / API.
4. Cree ou copie une cle API v4.
5. Ne colle pas cette cle dans une conversation. Mets-la uniquement dans `.env.local`.

Kit recommande les cles API v4 pour les integrations developpeur recentes. Elles utilisent le header `X-Kit-Api-Key`.

### Form ID newsletter

1. Cree un formulaire Kit pour la newsletter du Cercle1000.
2. Ouvre ce formulaire dans Kit.
3. Recupere son identifiant numerique.
4. Si tu n'es pas sur de l'ID, renseigne seulement `KIT_API_KEY`, redemarre l'application, puis ouvre `/admin/newsletter` : la page liste les formulaires detectes et affiche l'ID a utiliser.

## 3. Configurer `.env.local`

Dans `D:\Cercle1000\.env.local`, complete :

```env
KIT_API_KEY="ta-cle-api-v4-kit"
KIT_NEWSLETTER_FORM_ID="123456"
```

Garde aussi les URLs locales actuelles :

```env
AUTH_URL="http://localhost:3001"
APP_BASE_URL="http://localhost:3001"
NEXT_PUBLIC_SITE_URL="http://localhost:3001"
```

Important : apres modification de `.env.local`, il faut redemarrer le serveur Next.js.

## 4. Redemarrer et verifier

```bash
npm run dev
```

Puis connecte-toi en admin :

```text
http://localhost:3001/admin/newsletter
```

La page doit afficher :

| Signal | Resultat attendu |
| --- | --- |
| Badge de page | `Kit connecte` si la cle et le formulaire sont valides. |
| Source active | `Kit`. |
| Configuration Kit | Compte Kit, email principal, plan, fuseau, formulaire retenu. |
| Formulaires detectes | Liste des formulaires Kit disponibles. |
| Abonnes suivis | Abonnes du formulaire Kit choisi. |

## 5. Tester une inscription publique

Ouvre une page avec formulaire newsletter, par exemple :

```text
http://localhost:3001/
http://localhost:3001/blog
http://localhost:3001/masterclasses
```

Soumets une adresse email de test. Le comportement attendu :

1. Le formulaire appelle `/api/newsletter/subscribe`.
2. Le service cree/met a jour l'abonne dans Kit.
3. Le service ajoute l'abonne au formulaire `KIT_NEWSLETTER_FORM_ID`.
4. Une copie locale est synchronisee dans `NewsletterSubscriber`.
5. Si Kit demande une confirmation, l'utilisateur recoit l'email de confirmation Kit.

## 6. Creer un brouillon newsletter depuis l'admin

Dans `/admin/newsletter`, utilise le bloc "Creer un brouillon Kit" :

1. Renseigne le sujet.
2. Renseigne le preview text.
3. Renseigne le contenu.
4. Clique sur "Creer le brouillon dans Kit".

L'application cree un broadcast Kit en brouillon, puis ajoute une notification admin locale.

## 7. Depannage rapide

| Probleme | Cause probable | Correction |
| --- | --- | --- |
| `KIT_API_KEY manquant` | La cle n'est pas dans `.env.local` ou serveur non redemarre. | Ajouter la cle et redemarrer `npm run dev`. |
| `KIT_NEWSLETTER_FORM_ID manquant` | La cle est presente mais pas l'ID formulaire. | Recuperer l'ID depuis Kit ou depuis `/admin/newsletter`. |
| `KIT_NEWSLETTER_FORM_ID invalide` | L'ID n'est pas un entier positif. | Mettre uniquement le nombre, sans URL ni texte. |
| Erreur 401 | Cle API incorrecte ou pas une cle v4 valide. | Regenerer/copier la cle v4 dans Kit. |
| Erreur 404 sur formulaire | L'ID ne correspond pas a un formulaire actif du compte. | Utiliser l'ID liste dans `/admin/newsletter`. |
| Le formulaire public reste en mode local | Variables absentes au demarrage. | Redemarrer Next.js apres modification de `.env.local`. |

## 8. References officielles

- Kit API v4 overview : `https://developers.kit.com/v4`
- Authentification API : header `X-Kit-Api-Key`
- Ajouter un abonne a un formulaire par email : `POST /v4/forms/{form_id}/subscribers`
- Lister les abonnes d'un formulaire : `GET /v4/forms/{form_id}/subscribers`
- Creer un brouillon broadcast : `POST /v4/broadcasts`
