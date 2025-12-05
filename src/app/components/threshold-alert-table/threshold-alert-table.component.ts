import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { CardModule } from 'primeng/card';
import { AlertService } from '../../services/alert.service';
import { Alert } from '../../models/alert.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-threshold-alert-table',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TagModule, CardModule],
  templateUrl: './threshold-alert-table.component.html'
})
export class ThresholdAlertTableComponent implements OnInit, OnDestroy {
  alerts: Alert[] = [];
  private subscription?: Subscription;

  constructor(private alertService: AlertService) {}

  ngOnInit() {
    this.subscription = this.alertService.alerts$.subscribe(alerts => {
      this.alerts = alerts.filter(a => !a.dismissed);
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  clearAlert(alertId: string) {
    this.alertService.clearAlert(alertId);
  }

  getStatusSeverity(status: string): 'success' | 'danger' {
    return status === 'Locked' ? 'danger' : 'success';
  }

  formatTimestamp(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  isAlertAtRisk(alert: Alert): boolean {
    return alert.status === 'Active' && alert.spendPct >= alert.thresholdPct;
  }
}
