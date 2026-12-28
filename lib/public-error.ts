/** Developer guide P21: database and exception text never reaches a user. A plain message the app wrote itself passes
 *  through; anything that looks internal is logged here and replaced. */
const INTERNAL = /invalid input syntax|violates|relation ".*"|column .* (does not exist|of)|duplicate key|schema cache|permission denied for|JWT|JSON object requested|PGRST|ECONN|ENOTFOUND|fetch failed|Cannot read propert|is not a function|Unexpected token/i;

export function publicError(message: string | null | undefined): string | undefined {
  if (!message || !INTERNAL.test(message)) return message ?? undefined;
  console.error("[api]", message);
  return "Something went wrong on our side. Please try again.";
}
