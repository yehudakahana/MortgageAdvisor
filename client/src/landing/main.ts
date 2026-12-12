// Entry for the static landing page (client/index.html). The page is complete
// without JS; this adds the stored theme, scroll reveals, the magnetic CTA and
// the signed-in label on the header button.
import "@fontsource-variable/heebo";
import "../index.css";
import "./styles/motion.css";
import "./styles/demos.css";
import { applyStoredTheme } from "../lib/theme";
import { initMagnetic } from "./magnetic";
import { initReveal } from "./reveal";
import { markSession } from "./session";

applyStoredTheme();
markSession();
initReveal();
initMagnetic();
