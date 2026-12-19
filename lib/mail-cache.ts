/** What the mail page last showed, kept for this browser tab so coming back to it is instant while fresh data
 *  loads behind it. Cleared on sign out, so one account never sees another's mail. */
export const mailCache = new Map<string, unknown>();
