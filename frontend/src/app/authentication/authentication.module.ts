import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { IonicModule } from '@ionic/angular';

import { AuthRoutingModule } from './auth-routing.module';
import { LoginComponent } from './login/login.component';
import { QrCodeComponent } from './qr-code/qr-code.component';
import { RegisterComponent } from './register/register.component';
import { SecondStepComponent } from './second-step/second-step.component';

@NgModule({
  declarations: [LoginComponent, RegisterComponent, SecondStepComponent, QrCodeComponent],
  imports: [AuthRoutingModule, CommonModule, FormsModule, IonicModule, RouterModule],
})
export class AuthenticationModule {}
