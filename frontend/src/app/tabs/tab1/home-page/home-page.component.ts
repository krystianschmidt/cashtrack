import { Component, inject } from '@angular/core';

import { FinanceService } from '../../../services/finance.service';

@Component({
  selector: 'home-page',
  templateUrl: './home-page.component.html',
  styleUrls: ['./home-page.component.scss'],
})
export class HomePageComponent {
  readonly finance = inject(FinanceService);
}
