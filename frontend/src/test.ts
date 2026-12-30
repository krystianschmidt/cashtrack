// This file is required by karma.conf.js and loads recursively all the .spec and framework files

import 'zone.js/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { getTestBed } from '@angular/core/testing';
import {
  BrowserDynamicTestingModule,
  platformBrowserDynamicTesting
} from '@angular/platform-browser-dynamic/testing';

// Every spec gets an HttpClient that never reaches a real server.
getTestBed().initTestEnvironment(
  [BrowserDynamicTestingModule, HttpClientTestingModule],
  platformBrowserDynamicTesting(),
);
