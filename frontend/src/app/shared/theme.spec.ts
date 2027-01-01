import { applyTheme, chooseTheme, chosenTheme } from './theme';

describe('theme', () => {
  const { classList } = document.documentElement;

  afterEach(() => chooseTheme(null));

  it('should follow the device until the user chooses something else', () => {
    applyTheme();
    expect(chosenTheme()).toBeNull();
    expect([classList.contains('light'), classList.contains('dark')]).toEqual([false, false]);

    chooseTheme('dark');
    expect(chosenTheme()).toBe('dark');
    expect([classList.contains('light'), classList.contains('dark')]).toEqual([false, true]);

    chooseTheme('light');
    expect([classList.contains('light'), classList.contains('dark')]).toEqual([true, false]);
  });

  it('should ignore a theme that does not exist', () => {
    localStorage.setItem('theme', 'blue');
    expect(chosenTheme()).toBeNull();
  });
});
