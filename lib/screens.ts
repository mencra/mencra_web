/** Real screenshots of the product, in public/screens. Only real captures go here: a service without one shows a drawing or text.
 *  Cropped to the working panel so no account name or customer detail is shown. Keys are service slugs, plus "dashboard". */
export type Screen = { src: string; width: number; height: number; alt: string };

/** Empty for now: the owner will send sharp captures. Put the file in public/screens and list it here, for example
 *  dashboard: { src: "/screens/dashboard.webp", width: 1920, height: 1080, alt: "MenCra dashboard" }. */
export const SCREENS: Record<string, Screen> = {};
