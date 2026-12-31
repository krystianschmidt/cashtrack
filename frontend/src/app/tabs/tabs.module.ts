import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';

import { SharedModule } from '../shared/shared.module';
import { TabsPageRoutingModule } from './tabs-routing.module';
import { TabsPage } from './tabs.page';

@NgModule({
  declarations: [TabsPage],
  imports: [CommonModule, IonicModule, SharedModule, TabsPageRoutingModule],
})
export class TabsPageModule {}
