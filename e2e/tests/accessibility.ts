import type { Page } from '@playwright/test';
import axe from 'axe-core';

import { expect } from './test';

/** Looks for texts that are hard to read and for elements without a name, in the light and in the dark theme. */
export async function expectAccessible(page: Page) {
  await page.evaluate(axe.source);
  for (const colorScheme of ['dark', 'light'] as const) {
    await page.emulateMedia({ colorScheme });
    await expect(page.locator('html')).toHaveCSS('color-scheme', colorScheme);
    expect(await page.evaluate(findProblems), colorScheme).toEqual([]);
  }
}

async function findProblems(): Promise<string[]> {
  const inside = (root: ParentNode): HTMLElement[] => [...root.querySelectorAll<HTMLElement>('*')]
    .flatMap(element => element.shadowRoot ? [element, ...inside(element.shadowRoot)] : [element]);
  const elements = inside(document);

  // Some colors need a moment to change
  const transitions = () => elements.flatMap(element => element.getAnimations())
    .filter(animation => animation instanceof CSSTransition);
  while (transitions().length) {
    await Promise.allSettled(transitions().map(({ finished }) => finished));
  }

  // axe leaves out texts below other elements, and the effect of a click always lies above the text
  elements.filter(({ localName }) => localName === 'ion-ripple-effect')
    .forEach(effect => effect.style.display = 'none');

  // Some elements of Ionic hide their inner elements, for example the field and the label of ion-input
  const hiding = elements.filter((element): element is HTMLElement & { __childNodes: NodeList } => '__childNodes' in element);
  hiding.forEach(element =>
    Object.defineProperty(element, 'childNodes', { configurable: true, get: () => [...element.__childNodes] }));

  const { violations } = await (window as unknown as { axe: typeof axe }).axe.run(document, {
    runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'],
    rules: { 'aria-allowed-attr': { enabled: false } }, // ion-select has one that does not belong there
  });
  hiding.forEach(element => Reflect.deleteProperty(element, 'childNodes'));
  return violations.flatMap(({ nodes }) => nodes.map(({ html, failureSummary }) => `${html} ${failureSummary}`));
}
