/** The day / night choice for the marketing pages, kept in this browser. Day (white) is the default. */
export const THEME_KEY = "mencra.theme";
/** Runs before the page paints, so a visitor who chose night never sees a white flash. */
export const THEME_BOOT = `try{if(localStorage.getItem("${THEME_KEY}")==="dark")document.documentElement.setAttribute("data-mk","dark")}catch(e){}`;
