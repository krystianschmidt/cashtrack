const STORAGE_KEY = 'theme';
const THEMES = ['light', 'dark'] as const;

export type Theme = (typeof THEMES)[number];

/** What the user has chosen on this device. */
export function chosenTheme(): Theme | null {
  return THEMES.find(theme => theme === localStorage.getItem(STORAGE_KEY)) ?? null;
}

/** With null, the app follows the device. */
export function chooseTheme(theme: Theme | null) {
  if (theme) {
    localStorage.setItem(STORAGE_KEY, theme);
  } else {
    localStorage.removeItem(STORAGE_KEY);
  }
  applyTheme();
}

/** Tells the styles in theme/variables.scss which colors to use. */
export function applyTheme() {
  const chosen = chosenTheme();
  for (const theme of THEMES) {
    document.documentElement.classList.toggle(theme, theme === chosen);
  }
}
