/** A failure as a customer should read it. Our own sentences pass through; technical text (status codes, JSON,
 *  supplier names, stack words) never reaches the screen. The full text stays in jobs_log. */
const TECHNICAL = /[{}<>]|\b[45]\d\d\b|nvidia|embedding|supabase|postgres|pg-boss|serper|fetch failed|ECONN|ETIMEDOUT|\bat \w+\.|failed \(|Error:/i;

export const OUR_SIDE = "Something went wrong on our side. Please try again in a few minutes.";

export function plainError(message: unknown): string {
  const text = typeof message === "string" ? message.trim() : "";
  return !text || TECHNICAL.test(text) ? OUR_SIDE : text;
}
