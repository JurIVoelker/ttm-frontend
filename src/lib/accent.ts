/** Orange accents; the tokens live in styles/design.css. */
export const ACCENTS = {
  apricot: "Apricot",
  kupfer: "Kupfer",
  mandarine: "Mandarine",
} as const;

export type Accent = keyof typeof ACCENTS;

export const DEFAULT_ACCENT: Accent = "apricot";
export const ACCENT_STORAGE_KEY = "ttm-accent";

const isAccent = (value: string | undefined): value is Accent =>
  value !== undefined && Object.hasOwn(ACCENTS, value);

export const getAccent = (): Accent => {
  const value = document.documentElement.dataset.accent;
  return isAccent(value) ? value : DEFAULT_ACCENT;
};

export const setAccent = (accent: Accent) => {
  document.documentElement.dataset.accent = accent;
  try {
    localStorage.setItem(ACCENT_STORAGE_KEY, accent);
  } catch {
    // Storage can be blocked; the accent then only applies until the next reload
  }
};

/** Runs in <head> before the first paint, so a stored accent doesn't flash. */
export const ACCENT_INIT_SCRIPT = `try{var d=localStorage.getItem("${ACCENT_STORAGE_KEY}");if(${JSON.stringify(
  Object.keys(ACCENTS),
)}.indexOf(d)>-1)document.documentElement.dataset.accent=d}catch(e){}`;
