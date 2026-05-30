import {
  Component,
  OnInit,
  OnDestroy,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, Subscription } from 'rxjs';
import { exhaustMap, tap } from 'rxjs/operators';
import { KioskService } from '../services/kiosk.service';
import { CheckInResponse } from '../models/check-in.model';

type FeedbackState = 'idle' | 'loading' | 'granted' | 'denied';

@Component({
  selector: 'app-kiosk',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './kiosk.component.html',
  styleUrls: ['./kiosk.component.css'],
})
export class KioskComponent implements OnInit, OnDestroy {
  accessCode = signal('');
  feedbackState = signal<FeedbackState>('idle');
  feedbackMessage = signal('');
  memberName = signal('');

  // exhaustMap ensures only one in-flight request at a time - prevents double-tap
  private readonly submitSubject = new Subject<string>();
  private subscription!: Subscription;
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  readonly isLoading = computed(() => this.feedbackState() === 'loading');
  readonly isButtonDisabled = computed(
    () => this.isLoading() || this.accessCode().trim().length === 0,
  );

  constructor(private readonly kioskService: KioskService) {}

  ngOnInit(): void {
    this.subscription = this.submitSubject
      .pipe(
        tap(() => this.feedbackState.set('loading')),
        exhaustMap((code) => this.kioskService.checkIn(code)),
      )
      .subscribe({
        next: (response) => this.handleSuccess(response),
        error: () => this.handleError(),
      });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
    if (this.resetTimer) clearTimeout(this.resetTimer);
  }

  onKeyPress(digit: string): void {
    if (this.isLoading() || this.accessCode().length >= 20) return;
    if (digit === 'CLEAR') {
      this.accessCode.set('');
      return;
    }
    if (digit === 'BACK') {
      this.accessCode.update((v) => v.slice(0, -1));
      return;
    }
    this.accessCode.update((v) => v + digit);
  }

  onSubmit(): void {
    const code = this.accessCode().trim();
    if (!code || this.isLoading()) return;
    this.submitSubject.next(code);
  }

  private handleSuccess(response: CheckInResponse): void {
    this.feedbackState.set(response.access);
    this.feedbackMessage.set(response.message);
    this.memberName.set(response.member_name ?? '');
    this.scheduleReset();
  }

  private handleError(): void {
    this.feedbackState.set('denied');
    this.feedbackMessage.set('Connection error. Please try again.');
    this.memberName.set('');
    this.scheduleReset();
  }

  private scheduleReset(): void {
    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => {
      this.accessCode.set('');
      this.feedbackState.set('idle');
      this.feedbackMessage.set('');
      this.memberName.set('');
    }, 3000);
  }
}
