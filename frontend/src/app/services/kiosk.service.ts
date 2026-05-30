import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CheckInResponse } from '../models/check-in.model';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class KioskService {
  private readonly checkInUrl = `${environment.apiUrl}/api/check-in`;

  constructor(private readonly http: HttpClient) {}

  checkIn(accessCode: string): Observable<CheckInResponse> {
    return this.http.post<CheckInResponse>(this.checkInUrl, {
      access_code: accessCode,
    });
  }
}
