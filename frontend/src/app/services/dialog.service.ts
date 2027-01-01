import { inject, Service, Type } from '@angular/core';
import { AlertController, ModalController, ToastController } from '@ionic/angular';

import { TEXTS } from '../texts/texts';

@Service()
export class DialogService {
  private readonly alerts = inject(AlertController);
  private readonly modals = inject(ModalController);
  private readonly texts = inject(TEXTS);
  private readonly toasts = inject(ToastController);

  /** Opens a component as a dialog with a name for screen readers. The result tells how the user has closed it. */
  async open(component: Type<unknown>, name: string, inputs?: Record<string, unknown>): Promise<string | undefined> {
    const modal = await this.modals.create({
      component,
      componentProps: inputs,
      htmlAttributes: { 'aria-label': name },
      // On an iPhone, the dialog lies like a card on what is below
      presentingElement: await this.modals.getTop() ?? document.querySelector('ion-router-outlet') ?? undefined,
    });
    await modal.present();
    return (await modal.onDidDismiss()).role;
  }

  /** Asks before something that cannot be undone. */
  async confirm(question: string): Promise<boolean> {
    const alert = await this.alerts.create({
      header: question,
      buttons: [
        { text: this.texts.actions.no, role: 'cancel' },
        { text: this.texts.actions.yes, role: 'destructive' },
      ],
    });
    await alert.present();
    return (await alert.onDidDismiss()).role === 'destructive';
  }

  /** Shows a message for a few seconds. */
  async tell(message: string, color?: 'danger') {
    const toast = await this.toasts.create({ message, color, duration: 5000 });
    await toast.present();
  }
}
