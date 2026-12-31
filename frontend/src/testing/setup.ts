import { registerIcons } from '../app/shared/icons';

registerIcons();

/** Ionic needs this function, but jsdom does not have it. */
window.matchMedia ??= query => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => {},
  removeEventListener: () => {},
  addListener: () => {},
  removeListener: () => {},
  dispatchEvent: () => false,
});
