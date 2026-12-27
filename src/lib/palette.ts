/** Color palettes; the tokens live in styles/design.css. */
export const PALETTES = {
  belag: "Rot",
  ball: "Orange",
  pflaume: "Pflaume",
  nacht: "Nachtblau",
  oliv: "Oliv",
} as const;

export type Palette = keyof typeof PALETTES;

export const DEFAULT_PALETTE: Palette = "belag";
export const PALETTE_STORAGE_KEY = "ttm-palette";

const isPalette = (value: string | undefined): value is Palette =>
  value !== undefined && Object.hasOwn(PALETTES, value);

export const getPalette = (): Palette => {
  const value = document.documentElement.dataset.palette;
  return isPalette(value) ? value : DEFAULT_PALETTE;
};

export const setPalette = (palette: Palette) => {
  document.documentElement.dataset.palette = palette;
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, palette);
  } catch {
    // Storage can be blocked; the palette then only applies until the next reload
  }
};

/** Runs in <head> before the first paint, so a stored palette doesn't flash. */
export const PALETTE_INIT_SCRIPT = `try{var d=localStorage.getItem("${PALETTE_STORAGE_KEY}");if(${JSON.stringify(
  Object.keys(PALETTES),
)}.indexOf(d)>-1)document.documentElement.dataset.palette=d}catch(e){}`;
