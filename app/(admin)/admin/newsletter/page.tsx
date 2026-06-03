// Existing dependencies reused: protected admin layout, newsletter service, Kit API client and shared UI.
import { redirect } from "next/navigation";

import { requireSession } from "@/lib/auth/server-auth";
import {
  getKitAccountSummary,
  getKitNewsletterConfig,
  listKitBroadcasts,
  listKitFormSubscribers,
  listKitForms,
  type KitBroadcast,
  type KitForm,
  type KitSubscriber
} from "@/lib/newsletter/kit";
import { createNewsletterDraft, listNewsletterSubscribers } from "@/lib/newsletter/service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

type AdminNewsletterPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function getSingleParam(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function countLabel(value: number, appendPlus = false) {
  return appendPlus ? `${value}+` : String(value);
}

function errorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Une erreur inattendue est survenue.";
}

function formatDate(value: Date | string | null | undefined) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleDateString("fr-FR");
}

function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString("fr-FR");
}

function formatKitSubscriberState(state: KitSubscriber["state"]) {
  if (state === "active") {
    return "confirmé";
  }

  if (state === "inactive") {
    return "en attente";
  }

  if (state === "cancelled") {
    return "désinscrit";
  }

  if (state === "bounced") {
    return "bounce";
  }

  return "plainte";
}

function formatBroadcastState(broadcast: KitBroadcast) {
  if (broadcast.send_at) {
    return `Programmé le ${formatDateTime(broadcast.send_at)}`;
  }

  if (broadcast.public) {
    return "Publié";
  }

  return "Brouillon";
}

export default async function AdminNewsletterPage({ searchParams }: AdminNewsletterPageProps) {
  await requireSession("admin");
  const params = (await searchParams) ?? {};
  const pageStatus = getSingleParam(params.status);
  const pageMessage = getSingleParam(params.message);
  const broadcastId = getSingleParam(params.broadcast);
  const kitConfig = getKitNewsletterConfig();
  const localSubscribers = await listNewsletterSubscribers();

  let kitAccount: Awaited<ReturnType<typeof getKitAccountSummary>> | null = null;
  let kitBroadcasts: KitBroadcast[] = [];
  let kitForms: KitForm[] = [];
  let kitSubscribers: KitSubscriber[] = [];
  let kitSubscribersTruncated = false;
  let kitError: string | null = null;

  if (kitConfig.hasApiKey) {
    try {
      const [accountPayload, forms, broadcasts, subscriberPayload] = await Promise.all([
        getKitAccountSummary(),
        listKitForms(50),
        listKitBroadcasts(8),
        kitConfig.hasFormId
          ? listKitFormSubscribers({
              maxItems: 1000,
              status: "all"
            })
          : Promise.resolve({ subscribers: [], truncated: false })
      ]);

      kitAccount = accountPayload;
      kitBroadcasts = broadcasts;
      kitForms = forms;
      kitSubscribers = subscriberPayload.subscribers;
      kitSubscribersTruncated = subscriberPayload.truncated;
    } catch (error) {
      kitError = errorMessage(error);
    }
  }

  const configuredForm =
    kitConfig.formId !== null ? kitForms.find((form) => form.id === kitConfig.formId) ?? null : null;
  const showKitSubscriberData = kitConfig.hasApiKey && kitConfig.hasFormId && !kitError;
  const totalSubscribers = showKitSubscriberData ? kitSubscribers.length : localSubscribers.length;
  const confirmedSubscribers = showKitSubscriberData
    ? kitSubscribers.filter((subscriber) => subscriber.state === "active").length
    : localSubscribers.filter((subscriber) => subscriber.optInStatus === "confirmed").length;
  const pendingSubscribers = showKitSubscriberData
    ? kitSubscribers.filter((subscriber) => subscriber.state === "inactive").length
    : localSubscribers.filter((subscriber) => subscriber.optInStatus === "pending").length;

  async function createKitDraftAction(formData: FormData) {
    "use server";

    const session = await requireSession("admin");

    try {
      const draft = await createNewsletterDraft({
        adminUserId: session.user!.id,
        body: String(formData.get("body") ?? ""),
        previewText: String(formData.get("previewText") ?? ""),
        subject: String(formData.get("subject") ?? "")
      });

      redirect(`/admin/newsletter?status=draft-created&broadcast=${draft.broadcastId}`);
    } catch (error) {
      redirect(
        `/admin/newsletter?status=error&message=${encodeURIComponent(errorMessage(error))}`
      );
    }
  }

  return (
    <div className="content-stack admin-newsletter-page">
      <Card variant="highlighted">
        <Badge
          dot
          variant={kitConfig.hasApiKey && !kitError && !kitConfig.partiallyConfigured ? "success" : "warning"}
        >
          {kitConfig.hasApiKey && !kitConfig.partiallyConfigured && !kitError
            ? "Kit connecté"
            : "Configuration newsletter"}
        </Badge>
        <h1>Gestion newsletter</h1>
        <p className="muted">
          Kit devient la source de vérité pour la collecte et la préparation des envois. Cette page
          montre l&apos;état de connexion, le formulaire retenu et les derniers abonnés.
        </p>
      </Card>

      {pageStatus === "draft-created" ? (
        <Card variant="bordered">
          <Badge dot variant="success">
            Brouillon créé
          </Badge>
          <h2>Brouillon Kit enregistré</h2>
          <p className="muted">
            Le brouillon {broadcastId ? `#${broadcastId}` : "Kit"} a été créé. Vous pouvez
            maintenant finaliser le design, la cible et l&apos;envoi dans Kit.
          </p>
        </Card>
      ) : null}

      {pageStatus === "error" ? (
        <Card variant="bordered">
          <Badge dot variant="warning">
            Action interrompue
          </Badge>
          <h2>Impossible de finaliser l&apos;action dans Kit</h2>
          <p className="muted">{pageMessage ?? "Merci de vérifier la configuration Kit."}</p>
        </Card>
      ) : null}

      {kitError ? (
        <Card variant="bordered">
          <Badge dot variant="warning">
            Connexion Kit en erreur
          </Badge>
          <h2>La page utilise le miroir local en secours</h2>
          <p className="muted">{kitError}</p>
        </Card>
      ) : null}

      <div className="member-summary-grid">
        <Card>
          <span className="muted">Source active</span>
          <strong className="metric-value">{showKitSubscriberData ? "Kit" : "Locale"}</strong>
        </Card>
        <Card>
          <span className="muted">Abonnés suivis</span>
          <strong className="metric-value">
            {countLabel(totalSubscribers, showKitSubscriberData && kitSubscribersTruncated)}
          </strong>
        </Card>
        <Card>
          <span className="muted">Confirmés</span>
          <strong className="metric-value">
            {countLabel(confirmedSubscribers, showKitSubscriberData && kitSubscribersTruncated)}
          </strong>
        </Card>
        <Card>
          <span className="muted">En attente</span>
          <strong className="metric-value">
            {countLabel(pendingSubscribers, showKitSubscriberData && kitSubscribersTruncated)}
          </strong>
        </Card>
      </div>

      {showKitSubscriberData && kitSubscribersTruncated ? (
        <Card variant="glass">
          <p className="muted">
            Les indicateurs Kit ci-dessus sont calculés sur les 1 000 abonnés les plus récents.
            Le tableau liste les 100 plus récents pour garder la page fluide.
          </p>
        </Card>
      ) : null}

      <div className="two-column">
        <Card variant="glass">
          <h2>Créer un brouillon Kit</h2>
          <form action={createKitDraftAction} className="form-stack">
            <Input
              hint="Le sujet du broadcast dans Kit."
              label="Sujet"
              name="subject"
              placeholder="Cette semaine dans l'IA..."
            />
            <Input
              hint="Texte affiché en aperçu dans les boîtes mail."
              label="Preview text"
              name="previewText"
              placeholder="Les 3 signaux à ne pas manquer cette semaine"
            />
            <Input
              hint="Saisissez un texte brut. Il sera converti en HTML simple pour Kit."
              label="Contenu"
              name="body"
              placeholder="Bonjour à toutes et tous..."
              rows={10}
              type="textarea"
            />
            <Button disabled={!kitConfig.hasApiKey} type="submit" variant="accent">
              Créer le brouillon dans Kit
            </Button>
          </form>
        </Card>

        <Card>
          <div className="panel-header">
            <div>
              <Badge
                dot
                variant={kitConfig.hasApiKey && !kitError && !kitConfig.partiallyConfigured ? "success" : "warning"}
              >
                Connexion
              </Badge>
              <h2>Configuration Kit</h2>
            </div>
          </div>

          <div className="admin-detail-grid">
            <div className="admin-mini-metric">
              <span className="admin-mini-metric__label">Compte</span>
              <strong>{kitAccount?.account.name ?? "Non connecté"}</strong>
              <span className="muted">{kitAccount?.account.primary_email_address ?? "-"}</span>
            </div>
            <div className="admin-mini-metric">
              <span className="admin-mini-metric__label">Plan</span>
              <strong>{kitAccount?.account.plan_type ?? "-"}</strong>
              <span className="muted">
                {kitAccount?.account.timezone?.friendly_name ?? "Fuseau non disponible"}
              </span>
            </div>
            <div className="admin-mini-metric">
              <span className="admin-mini-metric__label">Formulaire retenu</span>
              <strong>{configuredForm?.name ?? "À sélectionner"}</strong>
              <span className="muted">
                {configuredForm ? `KIT_NEWSLETTER_FORM_ID=${configuredForm.id}` : "-"}
              </span>
            </div>
            <div className="admin-mini-metric">
              <span className="admin-mini-metric__label">Variables serveur</span>
              <strong>
                {kitConfig.hasApiKey ? "KIT_API_KEY présent" : "KIT_API_KEY manquant"}
              </strong>
              <span className="muted">
                {kitConfig.invalidFormId
                  ? "KIT_NEWSLETTER_FORM_ID invalide"
                  : kitConfig.hasFormId
                    ? "KIT_NEWSLETTER_FORM_ID présent"
                    : "KIT_NEWSLETTER_FORM_ID manquant"}
              </span>
            </div>
          </div>

          <div className="form-stack">
            <Button href="https://app.kit.com" rel="noreferrer" target="_blank" variant="secondary">
              Ouvrir Kit
            </Button>
            {configuredForm?.embed_url ? (
              <Button
                href={configuredForm.embed_url}
                rel="noreferrer"
                target="_blank"
                variant="ghost"
              >
                Ouvrir le formulaire hébergé
              </Button>
            ) : null}
          </div>
        </Card>
      </div>

      {kitConfig.partiallyConfigured || !kitConfig.hasApiKey ? (
        <Card variant="glass">
          <h2>Étapes de configuration</h2>
          <p className="muted">
            Ajoutez ces variables serveur pour basculer complètement la newsletter sur Kit.
          </p>
          <pre>
            <code>{`KIT_API_KEY="your-kit-v4-key"\nKIT_NEWSLETTER_FORM_ID="123456"`}</code>
          </pre>
          <p className="muted">
            Si seule la clé API est présente, choisissez l&apos;ID d&apos;un formulaire dans le tableau
            ci-dessous puis redémarrez l&apos;application.
          </p>
        </Card>
      ) : null}

      {kitForms.length ? (
        <Card variant="glass">
          <div className="panel-header">
            <div>
              <Badge dot variant="info">
                Formulaires Kit
              </Badge>
              <h2>Formulaires détectés</h2>
            </div>
          </div>

          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Type</th>
                  <th>Ouverture</th>
                </tr>
              </thead>
              <tbody>
                {kitForms.map((form) => (
                  <tr key={form.id}>
                    <td>{form.id}</td>
                    <td>{form.name}</td>
                    <td>{form.type ?? "-"}</td>
                    <td>
                      {form.embed_url ? (
                        <a href={form.embed_url} rel="noreferrer" target="_blank">
                          Voir
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : null}

      {kitBroadcasts.length ? (
        <Card>
          <div className="panel-header">
            <div>
              <Badge dot variant="premium">
                Broadcasts
              </Badge>
              <h2>Récents dans Kit</h2>
            </div>
          </div>

          <div className="admin-activity-list">
            {kitBroadcasts.map((broadcast) => (
              <div key={broadcast.id} className="admin-activity-item">
                <p>
                  <strong>{broadcast.subject ?? "Sans sujet"}</strong>
                </p>
                <p className="muted">
                  {formatBroadcastState(broadcast)} - créé le {formatDateTime(broadcast.created_at)}
                </p>
                {broadcast.public_url ? (
                  <p>
                    <a href={broadcast.public_url} rel="noreferrer" target="_blank">
                      Voir la version publique
                    </a>
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Email</th>
              <th>Nom</th>
              <th>Statut</th>
              <th>Inscription</th>
            </tr>
          </thead>
          <tbody>
            {showKitSubscriberData ? (
              kitSubscribers.slice(0, 100).map((subscriber) => (
                <tr key={subscriber.id}>
                  <td>{subscriber.email_address}</td>
                  <td>{subscriber.first_name ?? "-"}</td>
                  <td>{formatKitSubscriberState(subscriber.state)}</td>
                  <td>{formatDate(subscriber.added_at ?? subscriber.created_at)}</td>
                </tr>
              ))
            ) : (
              localSubscribers.map((subscriber) => (
                <tr key={subscriber.id}>
                  <td>{subscriber.email}</td>
                  <td>{subscriber.name ?? "-"}</td>
                  <td>{subscriber.optInStatus}</td>
                  <td>{formatDate(subscriber.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
