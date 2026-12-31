import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { AuthenticationService } from '../../../services/authentication.service';
import { ProfilePageComponent } from './profile-page.component';

describe('ProfilePageComponent', () => {
  it('should show who is signed in', () => {
    TestBed.configureTestingModule({
      declarations: [ProfilePageComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    });
    TestBed.inject(AuthenticationService).session = {
      step: 'DONE',
      user: { username: 'jane', name: 'Jane Doe', admin: false },
    };
    const fixture = TestBed.createComponent(ProfilePageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('jane');
    expect(fixture.nativeElement.textContent).toContain('Jane Doe');
  });
});
