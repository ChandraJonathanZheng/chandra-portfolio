/** All HTTP details live here; components only deal with data and states. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status = 0,
    /** Field errors from an ASP.NET validation problem, keyed by field name. */
    readonly errors: Record<string, string[]> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, { ...init, headers: { Accept: "application/json", ...init.headers } });
  const body = (response.headers.get("content-type") ?? "").includes("json") ? await response.json() : null;
  if (!response.ok) {
    throw new ApiError(body?.detail ?? body?.title ?? `Request failed (${response.status})`, response.status, body?.errors ?? {});
  }
  return body as T;
}

export type ContactValues = { name: string; email: string; message: string; website: string };

export function sendContact(values: ContactValues, signal?: AbortSignal) {
  return request<{ message: string }>("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
    signal,
  });
}

/** Only http(s) links render, so a typo in the content never becomes a javascript: or dead link. */
export function safeWebUrl(value: string | null | undefined) {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}
