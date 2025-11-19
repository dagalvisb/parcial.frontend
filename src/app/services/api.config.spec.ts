import { TestBed } from '@angular/core/testing';

import { API_CONFIG } from './api.config';

describe('ApiConfig', () => {
  let service: typeof API_CONFIG;

  beforeEach(() => {
    // API_CONFIG is a plain exported config object, not an Angular injection token/provider.
    service = API_CONFIG;
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
