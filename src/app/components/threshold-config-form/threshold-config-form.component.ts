import { Component, OnInit, output, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CardModule } from 'primeng/card';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { CardService } from '../../services/card.service';
import { ThresholdService } from '../../services/threshold.service';
import { AlertService } from '../../services/alert.service';
import { Card } from '../../models/card.model';

export interface ThresholdAlertEvent {
  type: 'locked' | 'at-risk';
  cardId: string;
  spendPct: number;
  thresholdPct: number;
}

@Component({
  selector: 'app-threshold-config-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputNumberModule,
    InputTextModule,
    ToggleSwitchModule,
    ButtonModule,
    SelectModule,
    MultiSelectModule,
    CardModule
  ],
  templateUrl: './threshold-config-form.component.html'
})
export class ThresholdConfigFormComponent implements OnInit {
  thresholdSaved = output<void>();
  alertTriggered = output<ThresholdAlertEvent>();

  cards: Card[] = [];
  selectedCardId: string | null = null;
  @Input() cardId?: string;
  thresholdPct: number = 80;
  autoLock: boolean = false;
  notificationRecipients: string[] = [];

  recipientOptions = [
    { label: 'Admin (admin@wex.com)', value: 'admin@wex.com' },
    { label: 'Fleet Manager (manager@wex.com)', value: 'manager@wex.com' },
    { label: 'Finance Team (finance@wex.com)', value: 'finance@wex.com' }
  ];

  constructor(
    private cardService: CardService,
    private thresholdService: ThresholdService,
    private alertService: AlertService,
    public config: DynamicDialogConfig,
    public ref: DynamicDialogRef
  ) {}

  ngOnInit() {
    this.cards = this.cardService.getCards();
    this.cardService.cards$.subscribe(cards => {
      this.cards = cards;
    });

    if (this.config.data?.cardId) {
      this.selectedCardId = this.config.data.cardId;
      this.onCardChange();
    }
  }

  onCardChange() {
    if (this.selectedCardId) {
      const existingThreshold = this.thresholdService.getThreshold(this.selectedCardId);
      if (existingThreshold) {
        this.thresholdPct = existingThreshold.thresholdPct;
        this.autoLock = existingThreshold.autoLock;
        this.notificationRecipients = existingThreshold.notificationRecipients || [];
      } else {
        this.thresholdPct = 80;
        this.autoLock = false;
        this.notificationRecipients = [];
      }
    }
  }

  onSubmit() {
    if (this.selectedCardId) {
      const card = this.cardService.getCardById(this.selectedCardId);
      const previousThreshold = this.thresholdService.getThreshold(this.selectedCardId);

      if (card) {
        const spendPct = (card.spend / card.limit) * 100;
        const wasAutoLockEnabled = previousThreshold?.autoLock || false;

        // Check if the new threshold puts the card at risk
        const nowAtRisk = spendPct >= this.thresholdPct;
        const wasAtRisk = previousThreshold ? spendPct >= previousThreshold.thresholdPct : false;

        // Check if auto-lock is being enabled
        const autoLockEnabled = this.autoLock && !wasAutoLockEnabled;

        // Save the threshold
        this.thresholdService.saveThreshold({
          cardId: this.selectedCardId,
          thresholdPct: this.thresholdPct,
          autoLock: this.autoLock,
          notificationRecipients: this.notificationRecipients
        });

        // Trigger alerts and toasts if needed
        if (nowAtRisk && !wasAtRisk) {
          // Card is now at risk due to threshold change
          const status = this.autoLock ? 'Locked' : 'Active';
          this.alertService.triggerAlert(this.selectedCardId, spendPct, this.thresholdPct, status);

          const alertEvent: ThresholdAlertEvent = this.autoLock
            ? {
                type: 'locked',
                cardId: this.selectedCardId,
                spendPct: Math.round(spendPct),
                thresholdPct: this.thresholdPct
              }
            : {
                type: 'at-risk',
                cardId: this.selectedCardId,
                spendPct: Math.round(spendPct),
                thresholdPct: this.thresholdPct
              };

          if (this.autoLock) {
            this.cardService.lockCard(this.selectedCardId);
          }

          // Call the callback if provided
          if (this.config.data?.onAlertTriggered) {
            this.config.data.onAlertTriggered(alertEvent);
          }
        } else if (autoLockEnabled && nowAtRisk) {
          // Auto-lock was just enabled and card is already at risk
          this.alertService.triggerAlert(this.selectedCardId, spendPct, this.thresholdPct, 'Locked');
          this.cardService.lockCard(this.selectedCardId);

          const alertEvent: ThresholdAlertEvent = {
            type: 'locked',
            cardId: this.selectedCardId,
            spendPct: Math.round(spendPct),
            thresholdPct: this.thresholdPct
          };

          // Call the callback if provided
          if (this.config.data?.onAlertTriggered) {
            this.config.data.onAlertTriggered(alertEvent);
          }
        }
      }

      this.thresholdSaved.emit();
      this.ref.close();
    }
  }

  onCancel() {
    this.ref.close();
  }

  isFormValid(): boolean {
    return this.selectedCardId !== null && this.thresholdPct > 0 && this.thresholdPct <= 100;
  }
}
