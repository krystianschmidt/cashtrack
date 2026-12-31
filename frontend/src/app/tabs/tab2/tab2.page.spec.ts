import { TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { Tab2PageModule } from './tab2.module';
import { Tab2Page } from './tab2.page';

describe('Tab2Page', () => {
  it('should render with everything in it', async () => {
    await TestBed.configureTestingModule({
      imports: [Tab2PageModule, IonicModule.forRoot()],
    }).compileComponents();
    const fixture = TestBed.createComponent(Tab2Page);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('transaction-page transaction-list')).toBeTruthy();
  });
});
