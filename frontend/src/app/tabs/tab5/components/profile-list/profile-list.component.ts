import { formatDate } from '@angular/common';
import { Component, inject, Type } from '@angular/core';
import { AlertController, IonRouterOutlet, ModalController, NavController } from '@ionic/angular';

import { AuthenticationService } from '../../../../services/authentication.service';
import { NavLinkComponent } from '../../../../shared/components/nav-link/nav-link.component';
import { CategoriesModalComponent } from './categories-modal/categories-modal.component';
import { ExportDataModalComponent } from './export-data-modal/export-data-modal.component';
import { SettingsModalComponent } from './settings-modal/settings-modal.component';

const PAGES: Record<string, Type<unknown>> = {
  Categories: CategoriesModalComponent,
  Settings: SettingsModalComponent,
  ExportData: ExportDataModalComponent,
};

@Component({
  selector: 'profile-list',
  templateUrl: './profile-list.component.html',
  styleUrls: ['./profile-list.component.scss'],
})
export class ProfileListComponent {
  readonly authentication = inject(AuthenticationService);
  private readonly alerts = inject(AlertController);
  private readonly modals = inject(ModalController);
  private readonly navigation = inject(NavController);
  private readonly routerOutlet = inject(IonRouterOutlet);

  async navigateTo(page: string) {
    const modal = await this.modals.create({
      presentingElement: this.routerOutlet.nativeEl,
      component: NavLinkComponent,
      componentProps: { component: PAGES[page] },
    });
    await modal.present();
  }

  async invite() {
    const { code, expiresAt } = await this.authentication.invite();
    const link = `${location.origin}/auth/register#${code}`;
    const copy = { text: 'Copy', handler: () => void navigator.clipboard.writeText(link) };
    const alert = await this.alerts.create({
      header: 'Invitation',
      message: `Whoever opens this link first can create an account until ${formatDate(expiresAt, 'd MMMM', 'en-US')}.`,
      inputs: [{ value: link, attributes: { readonly: true, 'aria-label': 'Link' } }],
      // Browsers only offer the clipboard on secure connections
      buttons: [...(navigator.clipboard ? [copy] : []), { text: 'Close', role: 'cancel' }],
    });
    await alert.present();
  }

  closeModal() {
    return this.modals.dismiss();
  }

  async logout() {
    await this.closeModal();
    await this.authentication.logout();
    await this.navigation.navigateRoot(this.authentication.page);
  }
}
