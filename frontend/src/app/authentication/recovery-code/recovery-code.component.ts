import { Component, inject, input, output } from '@angular/core';
import { IonButton } from '@ionic/angular';

import { TEXTS } from '../../texts/texts';

/** Shows a new recovery code, which is only possible once. */
@Component({
  selector: 'app-recovery-code',
  template: `
    <div class="page">
      <h1>{{ texts.secondStep.yourRecoveryCode }}</h1>
      <p>{{ texts.secondStep.recoveryCodeHint }}</p>
      <h2 class="code">{{ code() }}</h2>
      <ion-button expand="block" (click)="saved.emit()">{{ texts.secondStep.saved }}</ion-button>
    </div>
  `,
  styleUrl: '../sign-in-page.scss',
  imports: [IonButton],
})
export class RecoveryCodeComponent {
  readonly code = input.required<string>();
  readonly saved = output();
  readonly texts = inject(TEXTS);
}
