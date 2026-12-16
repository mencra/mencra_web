export const call = (url: string, method = "GET", body?: unknown): Promise<any> =>
  fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined })
    .then((r) => r.json())
    .catch(() => ({ ok: false, error: "Network error." }));

export const areaStyle = { background: "var(--lx-in)", border: "1px solid var(--lx-border)", color: "var(--lx-text)" } as const;
