import { AsyncPipe } from '@angular/common';
import { Component, inject, model, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonChip,
  IonCol,
  IonContent,
  IonGrid,
  IonModal,
  IonRow,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';

import { Filter, NO_FILTER } from '../../../models/filter';
import { FinanceService } from '../../../services/finance.service';
import { TEXTS } from '../../../texts/texts';

@Component({
  selector: 'app-transaction-filter',
  templateUrl: './transaction-filter.component.html',
  imports: [
    AsyncPipe,
    FormsModule,
    IonButton,
    IonChip,
    IonCol,
    IonContent,
    IonGrid,
    IonModal,
    IonRow,
    IonSelect,
    IonSelectOption,
  ],
})
export class TransactionFilterComponent {
  readonly filter = model(NO_FILTER);
  /** What the user selects. It only becomes the filter with "Apply". */
  readonly draft = signal(NO_FILTER);

  readonly modal = viewChild.required(IonModal);
  readonly finance = inject(FinanceService);
  readonly texts = inject(TEXTS);

  open() {
    this.draft.set(this.filter());
    return this.modal().present();
  }

  change(part: Partial<Filter>) {
    this.draft.update(draft => ({ ...draft, ...part }));
  }

  reset() {
    this.draft.set(NO_FILTER);
  }

  apply() {
    this.filter.set(this.draft());
    return this.modal().dismiss();
  }
}
