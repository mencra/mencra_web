/** Real screenshots of the product, in public/screens. Only real captures go here: a service without one shows a drawing or text.
 *  Cropped to the working panel so no account name or customer detail is shown. Keys are service slugs, plus "dashboard". */
export type Screen = { src: string; width: number; height: number; alt: string };

export const SCREENS: Record<string, Screen> = {
  dashboard: { src: "/screens/dashboard.webp", width: 584, height: 626, alt: "MenCra dashboard showing the AI agents and their status" },
  articles: { src: "/screens/articles.webp", width: 531, height: 430, alt: "Mr. Writer writing an article live in MenCra" },
  "keyword-research": { src: "/screens/keyword-research.webp", width: 512, height: 374, alt: "Keyword opportunities found by Mr. Keyword" },
};
