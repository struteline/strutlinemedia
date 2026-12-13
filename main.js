import { mountLayout } from "./layout.js";
import { initMotion } from "./motion.js";
import { initFx, initPreloader } from "./fx.js";

const delay = initPreloader();
mountLayout();
initMotion({ delay });
initFx(delay);
