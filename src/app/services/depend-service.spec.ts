import { TestBed } from '@angular/core/testing';

import { DependService } from './depend-service';

describe('DependService', () => {
  let service: DependService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DependService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
