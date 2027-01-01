import { bootstrapApplication } from '@angular/platform-browser';

import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { registerIcons } from './app/shared/icons';
import { applyTheme } from './app/shared/theme';

applyTheme();
registerIcons();
bootstrapApplication(AppComponent, appConfig).catch(error => console.error(error));
