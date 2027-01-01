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

function applyTheme() {
  const theme = chosenTheme() ?? (darkDevice().matches ? 'dark' : 'light');
  const { classList, style } = document.documentElement;
  classList.toggle('ion-palette-dark', theme === 'dark');
  style.colorScheme = theme;
}

/** Applies the theme now and whenever the device changes its own one, for example in the evening. */
export function startTheme() {
  applyTheme();
  darkDevice().addEventListener('change', applyTheme);
}

function darkDevice(): MediaQueryList {
  return matchMedia('(prefers-color-scheme: dark)');
}
