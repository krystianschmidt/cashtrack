import { chooseTheme, chosenTheme, startTheme } from './theme';

describe('theme', () => {
  const { classList, style } = document.documentElement;
  const device = { matches: false, addEventListener: vi.fn() };

  beforeEach(() => {
    vi.spyOn(window, 'matchMedia').mockReturnValue(device as unknown as MediaQueryList);
    device.matches = false;
  });

  afterEach(() => {
    chooseTheme(null);
    vi.restoreAllMocks();
  });

  function expectDark(dark: boolean) {
    expect(classList.contains('ion-palette-dark')).toBe(dark);
    expect(style.colorScheme).toBe(dark ? 'dark' : 'light');
  }

  it('should follow the device until the user chooses something else', () => {
    startTheme();
    expect(chosenTheme()).toBeNull();
    expectDark(false);

    const [event, deviceChanges] = device.addEventListener.mock.calls[0];
    expect(event).toBe('change');
    device.matches = true;
    deviceChanges();
    expectDark(true);

    chooseTheme('light');
    expect(chosenTheme()).toBe('light');
    expectDark(false);
    device.matches = false;
    chooseTheme('dark');
    expectDark(true);
  });

  it('should ignore a theme that does not exist', () => {
    localStorage.setItem('theme', 'blue');
    expect(chosenTheme()).toBeNull();
  });
});
