import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { IonicModule } from '@ionic/angular';

import { AuthenticationModule } from '../authentication.module';
import { RegisterComponent } from './register.component';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuthenticationModule, IonicModule.forRoot(), RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should accept only valid usernames', () => {
    const username = component.formGroup.controls['username'];
    username.setValue('jane.doe-1');
    expect(username.valid).toBeTrue();
    username.setValue('jane doe');
    expect(username.valid).toBeFalse();
    username.setValue('jane..doe');
    expect(username.valid).toBeFalse();
  });
});
