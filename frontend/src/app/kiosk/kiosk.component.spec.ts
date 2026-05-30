import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
  discardPeriodicTasks,
} from '@angular/core/testing';
import { KioskComponent } from './kiosk.component';
import { KioskService } from '../services/kiosk.service';
import { of, throwError } from 'rxjs';
import 'jasmine';

const mockKioskService = {
  checkIn: jasmine.createSpy('checkIn'),
};

describe('KioskComponent', () => {
  let component: KioskComponent;
  let fixture: ComponentFixture<KioskComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KioskComponent],
      providers: [{ provide: KioskService, useValue: mockKioskService }],
    }).compileComponents();

    fixture = TestBed.createComponent(KioskComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    mockKioskService.checkIn.calls.reset();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update accessCode on key press', () => {
    component.onKeyPress('5');
    component.onKeyPress('3');
    expect(component.accessCode()).toBe('53');
  });

  it('should remove last character on BACK', () => {
    component.onKeyPress('7');
    component.onKeyPress('2');
    component.onKeyPress('BACK');
    expect(component.accessCode()).toBe('7');
  });

  it('should clear the code on CLEAR', () => {
    component.onKeyPress('1');
    component.onKeyPress('2');
    component.onKeyPress('CLEAR');
    expect(component.accessCode()).toBe('');
  });

  it('should not submit when access code is empty', () => {
    component.accessCode.set('');
    component.onSubmit();
    expect(mockKioskService.checkIn).not.toHaveBeenCalled();
  });

  it('should set state to granted on successful check-in', fakeAsync(() => {
    mockKioskService.checkIn.and.returnValue(
      of({ access: 'granted' as const, message: 'Welcome, Test!', member_name: 'Test' }),
    );
    component.accessCode.set('TEST123');
    component.onSubmit();
    tick();

    expect(component.feedbackState()).toBe('granted');
    expect(component.memberName()).toBe('Test');
    
    tick(3000);
  }));

  it('should set state to denied when access is denied', fakeAsync(() => {
    mockKioskService.checkIn.and.returnValue(
      of({ access: 'denied' as const, message: 'Invalid access code.' }),
    );
    component.accessCode.set('WRONG');
    component.onSubmit();
    tick();

    expect(component.feedbackState()).toBe('denied');

    tick(3000);
  }));

  it('should set denied state on HTTP error', fakeAsync(() => {
    mockKioskService.checkIn.and.returnValue(
      throwError(() => new Error('Network error')),
    );
    component.accessCode.set('ANY');
    component.onSubmit();
    tick();

    expect(component.feedbackState()).toBe('denied');
    expect(component.feedbackMessage()).toContain('Connection error');

    tick(3000);
  }));

  it('should auto-reset after 3 seconds', fakeAsync(() => {
    mockKioskService.checkIn.and.returnValue(
      of({ access: 'granted' as const, message: 'Welcome!' }),
    );
    component.accessCode.set('XYZ');
    component.onSubmit();
    tick();

    expect(component.feedbackState()).toBe('granted');

    tick(3000);

    expect(component.feedbackState()).toBe('idle');
    expect(component.accessCode()).toBe('');
  }));
});