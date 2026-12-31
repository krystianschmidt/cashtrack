import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentProviders, Provider } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

/** Every spec gets Ionic, a router without pages and an HttpClient that never reaches a real server. */
const providers: (Provider | EnvironmentProviders)[] = [
  provideIonicAngular({ useSetInputAPI: true }),
  provideRouter([]),
  provideHttpClient(),
  provideHttpClientTesting(),
];

export default providers;
