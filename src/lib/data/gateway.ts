import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/** Server-side configuration; nothing here reaches the browser. */
export const env = {
  get gatewayUrl() {
    return required("SERVER_URL");
  },
  get orgId() {
    return required("ORG_ID");
  },
  get etbId() {
    return required("ETB_ID");
  },
  /**
   * System (super-admin) token, used here for reads only: the gateway hides opening hours, tags and the blog from
   * anonymous callers. It can write too, so it must never leave the server.
   */
  get systemToken() {
    return required("SYS_TOKEN");
  },
};

/** Seconds a catalogue answer is reused before the next request refreshes it (pages use the same value). */
export const CATALOG_REVALIDATE = 300;

export class GatewayError extends Error {
  constructor(
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "GatewayError";
  }
}

const TRANSIENT_STATUS = new Set([502, 503, 504]);

interface GatewayOptions {
  /** Cache the answer for this many seconds. Omit for mutations: they are never cached. */
  revalidate?: number;
  /** Send the system token (reads only). Orders are placed as an anonymous guest, without it. */
  asSystem?: boolean;
}

/**
 * Single entry point to the PostGraphile gateway, scoped to this restaurant (`scope: org:etb`).
 * A read that cannot connect or gets a 502/503/504 is tried once more; a mutation never is,
 * because the first attempt may have placed the order.
 */
export async function gateway<T>(
  query: string,
  variables: Record<string, unknown> = {},
  { revalidate, asSystem = false }: GatewayOptions = {},
): Promise<T> {
  const send = () =>
    fetch(env.gatewayUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        scope: `${env.orgId}:${env.etbId}`,
        ...(asSystem ? { Authorization: `Bearer ${env.systemToken}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
      ...(revalidate === undefined
        ? { cache: "no-store" as const }
        : { cache: "force-cache" as const, next: { revalidate, tags: ["gateway"] } }),
      signal: AbortSignal.timeout(20_000),
    });
  const retryable = !/^\s*mutation\b/.test(query);

  let response: Response;
  try {
    response = await send();
    if (retryable && TRANSIENT_STATUS.has(response.status)) response = await send();
  } catch (error) {
    if (!retryable || (error instanceof DOMException && error.name === "TimeoutError")) throw error;
    response = await send();
  }

  const payload = (await response.json().catch(() => ({}))) as { data?: T; errors?: { message: string }[] };
  if (payload.errors?.length) throw new GatewayError(payload.errors[0].message, payload.errors);
  if (!response.ok) throw new GatewayError(`Gateway responded ${response.status}`);
  if (!payload.data) throw new GatewayError("Gateway returned no data");
  return payload.data;
}

/** Variables every scoped query takes. */
export const scope = () => ({ idOrg: env.orgId, idEtb: env.etbId });
