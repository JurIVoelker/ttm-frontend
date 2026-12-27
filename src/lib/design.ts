/** Design directions; the tokens and shapes live in styles/designs.css. */
export const DESIGNS = {
  tisch: "Tisch",
  belag: "Belag",
  zaehlgeraet: "Zählgerät",
} as const;

export type Design = keyof typeof DESIGNS;

export const DEFAULT_DESIGN: Design = "tisch";
export const DESIGN_STORAGE_KEY = "ttm-design";

const isDesign = (value: string | undefined): value is Design =>
  value !== undefined && Object.hasOwn(DESIGNS, value);

export const getDesign = (): Design => {
  const value = document.documentElement.dataset.design;
  return isDesign(value) ? value : DEFAULT_DESIGN;
};

export const setDesign = (design: Design) => {
  document.documentElement.dataset.design = design;
  try {
    localStorage.setItem(DESIGN_STORAGE_KEY, design);
  } catch {
    // Storage can be blocked; the design then only applies until the next reload
  }
};

/** Runs in <head> before the first paint, so a stored design doesn't flash. */
export const DESIGN_INIT_SCRIPT = `try{var d=localStorage.getItem("${DESIGN_STORAGE_KEY}");if(${JSON.stringify(
  Object.keys(DESIGNS),
)}.indexOf(d)>-1)document.documentElement.dataset.design=d}catch(e){}`;
