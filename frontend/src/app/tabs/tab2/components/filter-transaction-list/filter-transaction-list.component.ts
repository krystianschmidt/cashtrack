import { Component, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { IonModal } from '@ionic/angular';

import { Filter, NO_FILTER } from '../../../../models/filter';
import { FinanceService } from '../../../../services/finance.service';

@Component({
  selector: 'filter-transaction-list',
  templateUrl: './filter-transaction-list.component.html',
  styleUrls: ['./filter-transaction-list.component.scss'],
})
export class FilterTransactionListComponent {
  @Input() filter = NO_FILTER;
  @Output() filterChange = new EventEmitter<Filter>();
  @ViewChild(IonModal) modal!: IonModal;

  /** What the user selects. It only becomes the filter with "Apply". */
  draft = { ...NO_FILTER };

  readonly finance = inject(FinanceService);

  open() {
    this.draft = { ...this.filter };
    return this.modal.present();
  }

  reset() {
    this.draft = { ...NO_FILTER };
  }

  apply() {
    this.filterChange.emit(this.draft);
    return this.modal.dismiss();
  }
}
