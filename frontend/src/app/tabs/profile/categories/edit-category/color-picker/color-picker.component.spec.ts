import { TestBed } from '@angular/core/testing';
import { PopoverController } from '@ionic/angular';

import { ColorPickerComponent } from './color-picker.component';

describe('ColorPickerComponent', () => {
  it('should return the selected color', async () => {
    const popovers = { dismiss: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: PopoverController, useValue: popovers }] });
    const fixture = TestBed.createComponent(ColorPickerComponent);
    fixture.componentRef.setInput('color', '#9B59B6');
    await fixture.whenStable();

    fixture.nativeElement.querySelectorAll('.color-container')[1].click();
    fixture.nativeElement.querySelector('ion-button').click();

    expect(popovers.dismiss).toHaveBeenCalledExactlyOnceWith('#663399');
  });
});
