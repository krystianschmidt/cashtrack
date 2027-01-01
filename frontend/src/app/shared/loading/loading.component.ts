import { Component, inject } from '@angular/core';
import { IonButton, IonProgressBar } from '@ionic/angular';

import { FinanceService } from '../../services/finance.service';
import { TEXTS } from '../../texts/texts';

/** Surrounds the data of a page and shows when it is loading or why it is missing. */
@Component({
  selector: 'app-loading',
  templateUrl: './loading.component.html',
  styleUrl: './loading.component.scss',
  imports: [IonButton, IonProgressBar],
})
export class LoadingComponent {
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);
}
