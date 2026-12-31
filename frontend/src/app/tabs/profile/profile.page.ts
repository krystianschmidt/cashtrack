import { formatDate } from '@angular/common';
import { Component, inject, Type, viewChild } from '@angular/core';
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
  private readonly alerts = inject(AlertController);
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
    return this.open(PlaceholderComponent, { title: 'Export Data' });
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
