/** The night / day choice for the marketing pages, kept in this browser. Night is the default. */
export const THEME_KEY = "mencra.theme";
/** Runs before the page paints, so a visitor who chose day never sees a dark flash. */
export const THEME_BOOT = `try{if(localStorage.getItem("${THEME_KEY}")==="light")document.documentElement.setAttribute("data-mk","light")}catch(e){}`;
