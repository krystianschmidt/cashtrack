import { TestBed } from '@angular/core/testing';
import { IonicModule, IonRouterOutlet } from '@ionic/angular';

import { Tab5PageModule } from './tab5.module';
import { Tab5Page } from './tab5.page';

describe('Tab5Page', () => {
  it('should render with everything in it', async () => {
    await TestBed.configureTestingModule({
      imports: [Tab5PageModule, IonicModule.forRoot()],
      providers: [{ provide: IonRouterOutlet, useValue: {} }],
    }).compileComponents();
    const fixture = TestBed.createComponent(Tab5Page);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('profile-page profile-list')).toBeTruthy();
  });
});
