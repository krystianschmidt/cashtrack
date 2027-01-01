import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { registerIcons } from './app/shared/icons';
import { startTheme } from './app/shared/theme';

startTheme();
registerIcons();
bootstrapApplication(AppComponent, appConfig).catch(error => console.error(error));
