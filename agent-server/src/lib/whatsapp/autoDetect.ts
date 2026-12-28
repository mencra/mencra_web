/** Is this WhatsApp message a machine's automatic reply? (guide P4, section 6.3). A score of 3 or more means yes.
 *  Patterns are data: add a language by adding a line. */
const PHRASES: RegExp[] = [
  /thank(s| you) for (contacting|reaching|messaging|your (message|inquiry|enquiry))/i,
  /we(\'|’| wi)ll (get back|respond|reply|be in touch)/i,
  /auto(matic|mated)?[- ]?(reply|response|message)/i,
  /(press|reply with|reply|type|send) \d (for|to)\b/i,
  /شكرا(ً)? (ل|على )(تواصلك|اتصالك|رسالتك)/,
  /हमसे संपर्क करने के लिए धन्यवाद/,
  /merci (de|pour) (nous avoir contact|votre message)/i,
  /(rabta|contact) karne (ka|ke liye) shukr?iya/i,
];
const HOURS = /(our|office|business|working) hours|out of (the )?office|currently (closed|unavailable|away)/i;
const MENU = /(^|\n)\s*[1-9][.)️⃣-]\s*\S+[\s\S]*\n\s*[2-9][.)️⃣-]\s*\S+/;

export function autoReplyScore(text: string, secondsSinceOurs: number | null = null): number {
  const t = String(text ?? "");
  let score = 0;
  if (PHRASES.some((re) => re.test(t))) score += 3;
  if (HOURS.test(t)) score += 2;
  if (MENU.test(t)) score += 2;
  if (secondsSinceOurs !== null && secondsSinceOurs >= 0 && secondsSinceOurs <= 60) score += 2;
  return score;
}

// Speed alone (2) is never enough: a person can answer quickly.
export const isAutoReply = (text: string, secondsSinceOurs: number | null = null): boolean => autoReplyScore(text, secondsSinceOurs) >= 3;
