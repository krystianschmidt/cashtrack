import { formatDate } from '@angular/common';
import { Component, inject, LOCALE_ID, Type, viewChild } from '@angular/core';
import {
  AlertController,
  IonButton,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonRouterOutlet,
  IonRow,
  IonText,
  IonTitle,
  IonToolbar,
  ModalController,
  NavController,
} from '@ionic/angular';

import { AuthenticationService } from '../../services/authentication.service';
import { TEXTS } from '../../texts/texts';
import { CategoriesComponent } from './categories/categories.component';
import { PlaceholderComponent } from './placeholder/placeholder.component';
import { SettingsComponent } from './settings/settings.component';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.scss',
  imports: [
    IonButton,
    IonCol,
    IonContent,
    IonGrid,
    IonHeader,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonRow,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class ProfilePage {
  /** Asks whether the user really wants to log out. */
  readonly modal = viewChild.required(IonModal);
  readonly authentication = inject(AuthenticationService);
  readonly texts = inject(TEXTS);
  private readonly alerts = inject(AlertController);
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

  openExport() {
    return this.open(PlaceholderComponent, { title: this.texts.profile.export });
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
    await this.modal().dismiss();
    await this.authentication.logout();
    await this.navigation.navigateRoot(this.authentication.page());
  }

  private async open(component: Type<unknown>, componentProps = {}) {
    const modal = await this.modals.create({
      presentingElement: this.routerOutlet.nativeEl,
      component,
      componentProps,
    });
    await modal.present();
  }
}
