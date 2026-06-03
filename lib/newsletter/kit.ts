import { AppError } from "@/lib/errors";

const KIT_API_BASE_URL = "https://api.kit.com/v4";
const KIT_MAX_PAGE_SIZE = 1000;

type SearchParamValue = boolean | number | string | null | undefined;

type KitPagination = {
  end_cursor?: string | null;
  has_next_page?: boolean;
  has_previous_page?: boolean;
  per_page?: number;
  start_cursor?: string | null;
};

type KitFetchOptions = RequestInit & {
  searchParams?: Record<string, SearchParamValue>;
};

export type KitSubscriberState = "active" | "inactive" | "bounced" | "complained" | "cancelled";

export type KitConfig = {
  apiKey: string | null;
  enabled: boolean;
  formId: number | null;
  hasApiKey: boolean;
  hasFormId: boolean;
  invalidFormId: boolean;
  partiallyConfigured: boolean;
  rawFormId: string | null;
};

export type KitAccount = {
  created_at: string;
  id: number;
  name: string;
  plan_type: string;
  primary_email_address: string;
  timezone?: {
    friendly_name: string;
    name: string;
    utc_offset: string;
  } | null;
};

export type KitBroadcast = {
  content: string | null;
  created_at: string;
  description: string | null;
  email_address: string | null;
  email_template?: {
    id: number;
    name: string;
  } | null;
  id: number;
  preview_text: string | null;
  public: boolean;
  public_url: string | null;
  publication_id: number;
  published_at: string | null;
  send_at: string | null;
  subject: string | null;
  subscriber_filter?: Array<Record<string, unknown>>;
  thumbnail_alt: string | null;
  thumbnail_url: string | null;
};

export type KitForm = {
  archived: boolean;
  created_at: string;
  embed_js: string | null;
  embed_url: string | null;
  format: string | null;
  id: number;
  name: string;
  type: string | null;
  uid: string;
};

export type KitSubscriber = {
  added_at?: string | null;
  canceled_at?: string | null;
  created_at: string;
  email_address: string;
  fields?: Record<string, string | null>;
  first_name: string | null;
  id: number;
  referrer?: string | null;
  referrer_utm_parameters?: Record<string, string | null> | null;
  state: KitSubscriberState;
};

type KitAccountResponse = {
  account: KitAccount;
  user: {
    email: string;
    id: number;
  };
};

type KitFormSubscribersResponse = {
  pagination: KitPagination;
  subscribers: KitSubscriber[];
};

function parseKitFormId(value: string | null) {
  if (!value) {
    return null;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }

  return parsed;
}

function buildKitUrl(pathname: string, searchParams?: Record<string, SearchParamValue>) {
  const url = pathname.startsWith("http")
    ? new URL(pathname)
    : new URL(pathname.replace(/^\//, ""), `${KIT_API_BASE_URL}/`);

  for (const [key, value] of Object.entries(searchParams ?? {})) {
    if (value === undefined || value === null || value === "") {
      continue;
    }

    url.searchParams.set(key, String(value));
  }

  return url;
}

function getKitApiKeyOrThrow() {
  const apiKey = process.env.KIT_API_KEY?.trim();

  if (!apiKey) {
    throw new AppError(
      "KIT_API_KEY is missing. Add a Kit V4 API key to enable the newsletter integration.",
      503,
      "KIT_API_KEY_MISSING"
    );
  }

  return apiKey;
}

function getKitFormIdOrThrow(formId?: number | null) {
  if (formId && Number.isInteger(formId) && formId > 0) {
    return formId;
  }

  const config = getKitNewsletterConfig();

  if (config.invalidFormId) {
    throw new AppError(
      "KIT_NEWSLETTER_FORM_ID is invalid. It must be a positive integer matching your Kit form id.",
      503,
      "KIT_FORM_ID_INVALID"
    );
  }

  if (!config.formId) {
    throw new AppError(
      "KIT_NEWSLETTER_FORM_ID is missing. Add the Kit form id that should collect newsletter signups.",
      503,
      "KIT_FORM_NOT_CONFIGURED"
    );
  }

  return config.formId;
}

async function readKitError(response: Response) {
  const fallbackMessage = `Kit API request failed with status ${response.status}.`;

  try {
    const payload = (await response.json()) as {
      error?: string;
      errors?: string[];
      message?: string;
    };

    if (Array.isArray(payload.errors) && payload.errors.length) {
      return payload.errors.join(" ");
    }

    if (typeof payload.error === "string" && payload.error) {
      return payload.error;
    }

    if (typeof payload.message === "string" && payload.message) {
      return payload.message;
    }
  } catch {
    return fallbackMessage;
  }

  return fallbackMessage;
}

async function kitFetch<T>(pathname: string, options: KitFetchOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("X-Kit-Api-Key", getKitApiKeyOrThrow());

  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(buildKitUrl(pathname, options.searchParams), {
    ...options,
    cache: "no-store",
    headers
  });

  if (!response.ok) {
    throw new AppError(await readKitError(response), response.status, "KIT_API_ERROR");
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json()) as T;
}

export function getKitNewsletterConfig(): KitConfig {
  const apiKey = process.env.KIT_API_KEY?.trim() || null;
  const rawFormId = process.env.KIT_NEWSLETTER_FORM_ID?.trim() || null;
  const formId = parseKitFormId(rawFormId);
  const hasApiKey = Boolean(apiKey);
  const hasFormId = formId !== null;
  const invalidFormId = Boolean(rawFormId && formId === null);

  return {
    apiKey,
    enabled: hasApiKey,
    formId,
    hasApiKey,
    hasFormId,
    invalidFormId,
    partiallyConfigured: invalidFormId || hasApiKey !== hasFormId,
    rawFormId
  };
}

export async function getKitAccountSummary() {
  return kitFetch<KitAccountResponse>("/account");
}

export async function listKitBroadcasts(limit = 6) {
  const payload = await kitFetch<{
    broadcasts: KitBroadcast[];
    pagination: KitPagination;
  }>("/broadcasts", {
    searchParams: {
      per_page: Math.min(limit, KIT_MAX_PAGE_SIZE)
    }
  });

  return payload.broadcasts;
}

export async function listKitForms(limit = 20) {
  const payload = await kitFetch<{
    forms: KitForm[];
    pagination: KitPagination;
  }>("/forms", {
    searchParams: {
      per_page: Math.min(limit, KIT_MAX_PAGE_SIZE),
      status: "active"
    }
  });

  return payload.forms;
}

export async function createOrUpdateKitSubscriber(input: {
  emailAddress: string;
  firstName?: string | null;
}) {
  const payload = await kitFetch<{ subscriber: KitSubscriber }>("/subscribers", {
    body: JSON.stringify({
      email_address: input.emailAddress,
      first_name: input.firstName?.trim() || null,
      state: "inactive"
    }),
    method: "POST"
  });

  return payload.subscriber;
}

export async function addKitSubscriberToForm(input: {
  emailAddress: string;
  formId?: number | null;
  referrer?: string | null;
}) {
  const payload = await kitFetch<{ subscriber: KitSubscriber }>(
    `/forms/${getKitFormIdOrThrow(input.formId)}/subscribers`,
    {
      body: JSON.stringify({
        email_address: input.emailAddress,
        referrer: input.referrer ?? null
      }),
      method: "POST"
    }
  );

  return payload.subscriber;
}

export async function createKitBroadcastDraft(input: {
  description: string;
  htmlContent: string;
  previewText: string;
  subject: string;
}) {
  const payload = await kitFetch<{ broadcast: KitBroadcast }>("/broadcasts", {
    body: JSON.stringify({
      content: input.htmlContent,
      description: input.description,
      email_address: null,
      preview_text: input.previewText,
      public: false,
      published_at: new Date().toISOString(),
      send_at: null,
      subject: input.subject,
      subscriber_filter: [
        {
          all: [{ type: "all_subscribers" }],
          any: null,
          none: null
        }
      ],
      thumbnail_alt: null,
      thumbnail_url: null
    }),
    method: "POST"
  });

  return payload.broadcast;
}

export async function listKitFormSubscribers({
  formId,
  maxItems = 100,
  status = "all"
}: {
  formId?: number | null;
  maxItems?: number;
  status?: KitSubscriberState | "all";
} = {}) {
  const resolvedFormId = getKitFormIdOrThrow(formId);
  const subscribers: KitSubscriber[] = [];
  let after: string | null = null;
  let hasNextPage = false;

  while (subscribers.length < maxItems) {
    const pageSize = Math.min(KIT_MAX_PAGE_SIZE, maxItems - subscribers.length);
    const page: KitFormSubscribersResponse = await kitFetch<KitFormSubscribersResponse>(
      `/forms/${resolvedFormId}/subscribers`,
      {
        searchParams: {
          after: after ?? undefined,
          per_page: pageSize,
          status
        }
      }
    );

    subscribers.push(...page.subscribers);
    hasNextPage = Boolean(page.pagination?.has_next_page && page.pagination?.end_cursor);
    after = hasNextPage ? page.pagination?.end_cursor ?? null : null;

    if (!hasNextPage || !after) {
      break;
    }
  }

  return {
    subscribers,
    truncated: hasNextPage && subscribers.length >= maxItems
  };
}
