import { Component } from '@angular/core';

import { NO_FILTER } from '../../models/filter';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
})
export class Tab2Page {
  filter = NO_FILTER;

  /** Whether the list can lack transactions. */
  get isFiltered(): boolean {
    return this.filter.filterBy !== 'all' || this.filter.category !== null;
  }
}
