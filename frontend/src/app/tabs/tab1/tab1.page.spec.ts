import { TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';

import { Tab1PageModule } from './tab1.module';
import { Tab1Page } from './tab1.page';

describe('Tab1Page', () => {
  it('should render with everything in it', async () => {
    await TestBed.configureTestingModule({
      imports: [Tab1PageModule, IonicModule.forRoot()],
    }).compileComponents();
    const fixture = TestBed.createComponent(Tab1Page);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('home-page transaction-list')).toBeTruthy();
  });
});
