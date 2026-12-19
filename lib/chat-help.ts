/** Answers the chat must always be able to give, with no model and no agent server: a new customer asking what to do
 *  next is a sale, and must never be met with an error code. Plain module. */
import { BRAND } from "./brand";

const HELP = /\b(what (should|do|can) i do|what now|what next|how (do|can) i (start|begin|use|connect)|get(ting)? started|help me|kiya (karna|karu|karun|krna|kru)|kya (karna|karu|karun|krna|kru)|kaise? (start|shuru|use|connect)|kese (start|shuru|use|connect)|ab (kiya|kya))\b/i;

export const asksWhatToDo = (q: string) => q.trim().length < 140 && HELP.test(q);

/** Roman Urdu / Hinglish when the question was written that way, otherwise English. */
const roman = (q: string) => /\b(kiya|kya|kaise|kese|karu|karun|karna|krna|kru|mujhe|mujh|hai|ha|ab|nahi|karo|bhai|yar)\b/i.test(q);

export function setupGuide(q: string, website: string | null): string {
  if (roman(q)) {
    return website
      ? "Aap ki website add ho chuki hai. Ab ye karein:\n1. **Site Brain** mein check karein ke team ne aap ka business sahi samjha.\n2. **Connect** se publishing jodein (WordPress ya custom website).\n3. Messaging chahiye to **WhatsApp** page par number link karein.\n4. Yahan likhein: **find me leads** ya **write an article**."
      : "Shuru karne ke liye:\n1. Left menu mein **Connect** kholein aur apni website add karein (WordPress ya custom).\n2. Leads ko message karne ke liye **WhatsApp** page par number link karein.\n3. Website nahi hai to yahan 2 line mein batayein ke aap ka business kya karta hai.\n4. Phir likhein: **find me leads**.";
  }
  return website
    ? "Your website is added. Next:\n1. Check in **Site Brain** that the team understood your business.\n2. Connect publishing from **Connect** (WordPress or a custom website).\n3. To message leads, link your number on the **WhatsApp** page.\n4. Then type **find me leads** or **write an article**."
    : "To get started:\n1. Open **Connect** in the left menu and add your website (WordPress or custom).\n2. To message leads, link your number on the **WhatsApp** page.\n3. No website? Tell me in two lines what your business does.\n4. Then type **find me leads**.";
}

/** Our side failed: said plainly, with what to do, and never with a status code. */
export function teamDown(q: string): string {
  return roman(q)
    ? `Maaf kijiye, ye kaam abhi shuru nahi ho saka. Masla hamari taraf hai, aap ki taraf nahi, aur aap ki daily limit se kuch kharch nahi hua. Thodi der baad dobara likhein, ya **${BRAND.supportEmail}** par batayein.`
    : `Sorry, I couldn't start that just now. The problem is on our side, not yours, and nothing was taken from your daily limit. Please try again in a few minutes, or tell us at **${BRAND.supportEmail}**.`;
}
