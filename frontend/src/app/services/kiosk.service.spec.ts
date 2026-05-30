import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { KioskService } from './kiosk.service';
import { environment } from '../../environments/environment';

describe('KioskService', () => {
  let service: KioskService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [KioskService],
    });
    service = TestBed.inject(KioskService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should POST to /api/check-in with the access_code', () => {
    const mockResponse = { access: 'granted' as const, message: 'Welcome!' };

    service.checkIn('TEST123').subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/api/check-in`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ access_code: 'TEST123' });
    req.flush(mockResponse);
  });

  it('should propagate HTTP errors to subscribers', () => {
    let errorReceived = false;

    service.checkIn('BADCODE').subscribe({
      next: () => fail('should have failed'),
      error: () => (errorReceived = true),
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/api/check-in`);
    req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
    expect(errorReceived).toBeTrue();
  });
});
