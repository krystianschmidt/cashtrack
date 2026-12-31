import { TestBed } from '@angular/core/testing';
import { PopoverController } from '@ionic/angular';

import { IconPickerComponent } from './icon-picker.component';

describe('IconPickerComponent', () => {
  it('should return the selected icon', async () => {
    const popovers = { dismiss: vi.fn() };
    TestBed.configureTestingModule({ providers: [{ provide: PopoverController, useValue: popovers }] });
    const fixture = TestBed.createComponent(IconPickerComponent);
    fixture.componentRef.setInput('icon', 'cart');
    await fixture.whenStable();

    fixture.nativeElement.querySelector('ion-icon[name="gift"]').click();
    fixture.nativeElement.querySelector('ion-button').click();

    expect(popovers.dismiss).toHaveBeenCalledExactlyOnceWith('gift');
  });
});
