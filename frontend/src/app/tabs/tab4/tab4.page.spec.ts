import { TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { Tab4PageModule } from './tab4.module';
import { Tab4Page } from './tab4.page';

describe('Tab4Page', () => {
  it('should render with everything in it', async () => {
    await TestBed.configureTestingModule({
      imports: [Tab4PageModule, IonicModule.forRoot()],
    }).compileComponents();
    const fixture = TestBed.createComponent(Tab4Page);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('budget-page budget-list')).toBeTruthy();
  });
});
