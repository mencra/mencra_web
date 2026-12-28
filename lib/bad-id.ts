/** Developer guide P21: a malformed id is a plain 400, never a database error. */
const BY_ID = /^\/api\/(content|leads|tasks|chat\/conversations)\/([^/]+)/;
const NOT_IDS = new Set(["board", "buyer-profile", "wa-check"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function badId(pathname: string): boolean {
  const id = BY_ID.exec(pathname)?.[2];
  return !!id && !NOT_IDS.has(id) && !UUID.test(id);
}
