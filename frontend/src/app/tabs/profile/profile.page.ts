import { formatDate } from '@angular/common';
import { Component, inject, LOCALE_ID, Type } from '@angular/core';
import {
  AlertController,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonRouterOutlet,
  IonRow,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
  NavController,
} from '@ionic/angular';

import { AuthenticationService } from '../../services/authentication.service';
import { DialogService } from '../../services/dialog.service';
import { FinanceService, toIsoDate } from '../../services/finance.service';
import { saveFile } from '../../shared/save-file';
import { TEXTS } from '../../texts/texts';
import { CategoriesComponent } from './categories/categories.component';
import { SettingsComponent } from './settings/settings.component';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.scss',
  imports: [
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonRow,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class ProfilePage {
  readonly authentication = inject(AuthenticationService);
  readonly texts = inject(TEXTS);
  private readonly alerts = inject(AlertController);
  private readonly dialogs = inject(DialogService);
  private readonly finance = inject(FinanceService);
  private readonly locale = inject(LOCALE_ID);
  private readonly modals = inject(ModalController);
  private readonly navigation = inject(NavController);
  private readonly routerOutlet = inject(IonRouterOutlet);

  openCategories() {
    return this.open(CategoriesComponent);
  }

  openSettings() {
    return this.open(SettingsComponent);
  }

  async export() {
    saveFile(await this.finance.exportTransactions(), `cashtrack-${toIsoDate(new Date())}.csv`);
  }

  async invite() {
    const { code, expiresAt } = await this.authentication.invite();
    const link = `${location.origin}/auth/register#${code}`;
    const { actions, dates, invitation } = this.texts;
    const copy = { text: actions.copy, handler: () => void navigator.clipboard.writeText(link) };
    const alert = await this.alerts.create({
      header: invitation.title,
      message: invitation.hint(formatDate(expiresAt, dates.day, this.locale)),
      inputs: [{ value: link, attributes: { readonly: true, 'aria-label': invitation.link } }],
      // Browsers only offer the clipboard on secure connections
      buttons: [...(navigator.clipboard ? [copy] : []), { text: actions.close, role: 'cancel' }],
    });
    await alert.present();
  }

  async logout() {
    if (await this.dialogs.confirm(this.texts.profile.reallyLogOut)) {
      await this.authentication.logout();
      await this.navigation.navigateRoot(this.authentication.page());
    }
  }

  private async open(component: Type<unknown>) {
    const modal = await this.modals.create({ component, presentingElement: this.routerOutlet.nativeEl });
    await modal.present();
  }
}
