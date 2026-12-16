/** Real screenshots of the product, in public/screens. Only real captures go here: a service without one shows text only.
 *  Names, phone numbers and emails are masked before capture. Keys are service slugs, plus "dashboard". */
export type Screen = { src: string; width: number; height: number; alt: string };

export const SCREENS: Record<string, Screen> = {};
