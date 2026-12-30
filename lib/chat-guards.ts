/** Asks that must never start work, whatever the model picks (guide P7). Pure. */

const LOGO = /\b(?:logo|logotype|wordmark|brand ?mark|emblem)\b|लोगो|شعار/i;
// A verb of making next to the word "logo". A question ("how do I add my logo?") is left to the assistant.
const MAKE = /\b(?:create|make|generate|design|draw|banao|bana\s*do|banado|bana\s*de|bnao|bna\s*do)\b/i;
const HOW = /^\s*(?:how|where|why|can\s+i|kaise|kahan|kyu|kyun)\b|\b(?:kaise|kahan)\b.*\?\s*$/i;

export const LOGO_REPLY = "I don't make official logos, so nothing was started. Upload your own file in **Site Brain**, under **Your logo**, and I will use that. I can make a normal picture for an article instead.";

/** True when the customer is ordering a logo to be drawn. */
export const asksForLogo = (message: string): boolean => LOGO.test(message) && MAKE.test(message) && !HOW.test(message);
