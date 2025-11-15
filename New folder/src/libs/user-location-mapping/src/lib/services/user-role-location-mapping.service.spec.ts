import { TestBed } from '@angular/core/testing';

import { UserRoleLocationMappingService } from './user-role-location-mapping.service';

describe('UserRoleLocationMappingService', () => {
  let service: UserRoleLocationMappingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UserRoleLocationMappingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
