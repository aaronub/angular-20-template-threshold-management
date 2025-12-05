import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageModule } from 'primeng/message';
import { ButtonModule } from 'primeng/button';
import { AlertService } from '../../services/alert.service';
import { Alert } from '../../models/alert.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-alert-banner',
  standalone: true,
  imports: [CommonModule, MessageModule, ButtonModule],
  templateUrl: './alert-banner.component.html'
})
export class AlertBannerComponent implements OnInit, OnDestroy {
  activeAlert: Alert | null = null;
  private subscription?: Subscription;

  constructor(private alertService: AlertService) {}

  ngOnInit() {
    this.subscription = this.alertService.activeAlert$.subscribe(alert => {
      this.activeAlert = alert;
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  dismissAlert() {
    if (this.activeAlert) {
      this.alertService.dismissAlert(this.activeAlert.id);
    }
  }

  getSeverity(): 'warn' | 'error' {
    return this.activeAlert?.status === 'Locked' ? 'error' : 'warn';
  }

  getMessage(): string {
    if (!this.activeAlert) return '';

    const cardId = this.activeAlert.cardId;
    const spendPct = this.activeAlert.spendPct;
    const status = this.activeAlert.status;

    if (status === 'Locked') {
      return `Card ${cardId} has been automatically locked after exceeding ${spendPct}% of its spend limit.`;
    }

    return `Card ${cardId} has reached ${spendPct}% of its spend limit.`;
  }
}
