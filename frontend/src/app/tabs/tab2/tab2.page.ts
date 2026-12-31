import { Component, ViewChild } from '@angular/core';

import { FilterTransactionListComponent } from './components/filter-transaction-list/filter-transaction-list.component';
import { Filter } from './components/filter-transaction-list/filter-transaction-list.model';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
})
export class Tab2Page {
  @ViewChild(FilterTransactionListComponent) filterTransactionList!: FilterTransactionListComponent;
  filter: Filter = { filterBy: 'all', sortBy: 'newest', category: null };

  onFilterApplied(filter: Filter) {
    this.filter = filter;
  }

  openFilterModal() {
    this.filterTransactionList.openModal();
  }
}
