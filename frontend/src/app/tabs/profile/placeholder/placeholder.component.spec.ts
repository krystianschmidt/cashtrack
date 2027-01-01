import { TestBed } from '@angular/core/testing';

import { PlaceholderComponent } from './placeholder.component';

describe('PlaceholderComponent', () => {
  it('should say which page is missing', async () => {
    const fixture = TestBed.createComponent(PlaceholderComponent);
    fixture.componentRef.setInput('title', 'Export data');
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelector('ion-title').textContent).toContain('Export data');
    expect(fixture.nativeElement.textContent).toContain('not finished yet');
  });
});
