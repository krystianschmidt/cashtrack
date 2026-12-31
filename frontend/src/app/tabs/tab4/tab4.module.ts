import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

import { SharedModule } from '../../shared/shared.module';
import { BudgetPageComponent } from './budget-page/budget-page.component';
import { BudgetCardComponent } from './components/budget-list/budget-card/budget-card.component';
import { BudgetListComponent } from './components/budget-list/budget-list.component';
import { Tab4PageRoutingModule } from './tab4-routing.module';
import { Tab4Page } from './tab4.page';

@NgModule({
  declarations: [Tab4Page, BudgetPageComponent, BudgetListComponent, BudgetCardComponent],
  imports: [CommonModule, FormsModule, IonicModule, SharedModule, Tab4PageRoutingModule],
})
export class Tab4PageModule {}
