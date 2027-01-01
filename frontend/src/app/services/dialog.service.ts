import { inject, Service } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';

import { TEXTS } from '../texts/texts';

/** Short questions and messages. */
@Service()
export class DialogService {
  private readonly alerts = inject(AlertController);
  private readonly texts = inject(TEXTS);
  private readonly toasts = inject(ToastController);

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
