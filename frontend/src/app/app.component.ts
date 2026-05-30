import { Component } from '@angular/core';
import { KioskComponent } from './kiosk/kiosk.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [KioskComponent],
  template: '<app-kiosk></app-kiosk>',
})
export class AppComponent {}
