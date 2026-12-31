import { Routes } from '@angular/router';

import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { SecondStepComponent } from './second-step/second-step.component';
import { onlyIn } from './step.guard';

export default [
  { path: 'login', component: LoginComponent, canActivate: [onlyIn('PASSWORD')] },
  { path: 'register', component: RegisterComponent, canActivate: [onlyIn('PASSWORD')] },
  { path: 'second-step', component: SecondStepComponent, canActivate: [onlyIn('TOTP_SETUP', 'TOTP')] },
] satisfies Routes;
