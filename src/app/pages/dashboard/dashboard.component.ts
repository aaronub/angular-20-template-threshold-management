import { Component, ViewChild, ViewContainerRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThresholdConfigFormComponent, ThresholdAlertEvent } from '../../components/threshold-config-form/threshold-config-form.component';
import { SpendSimulatorComponent } from '../../components/spend-simulator/spend-simulator.component';
import { ThresholdAlertTableComponent } from '../../components/threshold-alert-table/threshold-alert-table.component';
import { CardListComponent } from '../../components/card-list/card-list.component';
import { DisclaimerBannerComponent } from '../../components/disclaimer-banner/disclaimer-banner.component';
import { ToastNotificationComponent } from '../../components/toast-notification/toast-notification.component';
import { CardStatisticsComponent } from '../../components/card-statistics/card-statistics.component';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    SpendSimulatorComponent,
    ThresholdAlertTableComponent,
    CardListComponent,
    DisclaimerBannerComponent,
    ToastNotificationComponent,
    CardStatisticsComponent
  ],
  providers: [DialogService],
  templateUrl: './dashboard.component.html'
})
export class DashboardComponent {
  @ViewChild(ToastNotificationComponent) toastNotification!: ToastNotificationComponent;
  dialogRef?: DynamicDialogRef;

  constructor(private dialogService: DialogService) {}

  onThresholdSaved() {
    this.toastNotification.showSuccess('Threshold saved successfully', 'Your threshold configuration has been saved.');
    this.dialogRef?.close();
  }

  onCardSelected(cardId: string) {
    const ref = this.dialogService.open(ThresholdConfigFormComponent, {
      header: 'Configure Spend Threshold',
      width: '600px',
      data: {
        cardId,
        onAlertTriggered: (event: ThresholdAlertEvent) => this.onThresholdAlert(event)
      },
      modal: true,
      draggable: false,
      resizable: false
    });

    if (ref) {
      this.dialogRef = ref;
    }
  }

  onThresholdAlert(event: ThresholdAlertEvent) {
    if (event.type === 'locked') {
      this.toastNotification.showError(
        'Card Locked',
        `Card ${event.cardId} has been locked due to exceeding ${event.thresholdPct}% threshold (currently at ${event.spendPct}%)`
      );
    } else {
      this.toastNotification.showWarn(
        'Alert Triggered',
        `Card ${event.cardId} is now at risk - ${event.spendPct}% of limit used (threshold: ${event.thresholdPct}%)`
      );
    }
  }

  onSpendSimulated(event: { alerts: number; locked: number }) {
    if (event.alerts > 0) {
      this.toastNotification.showWarn(
        'Spend simulation completed',
        `${event.alerts} alert(s) triggered${event.locked > 0 ? `, ${event.locked} card(s) locked` : ''}.`
      );
    } else {
      this.toastNotification.showInfo('Spend simulation completed', 'No thresholds exceeded.');
    }
  }
}
