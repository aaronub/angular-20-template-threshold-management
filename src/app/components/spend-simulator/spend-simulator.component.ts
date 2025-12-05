import { Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { CardService } from '../../services/card.service';
import { ThresholdService } from '../../services/threshold.service';
import { AlertService } from '../../services/alert.service';
import { Card } from '../../models/card.model';

@Component({
  selector: 'app-spend-simulator',
  standalone: true,
  imports: [CommonModule, ButtonModule, CardModule],
  templateUrl: './spend-simulator.component.html'
})
export class SpendSimulatorComponent {
  spendSimulated = output<{ alerts: number; locked: number }>();

  isSimulating = false;

  constructor(
    private cardService: CardService,
    private thresholdService: ThresholdService,
    private alertService: AlertService
  ) {}

  simulateSpend() {
    this.isSimulating = true;

    setTimeout(() => {
      this.cardService.simulateSpend();

      const cardsAfter = this.cardService.getCards();
      let alertsTriggered = 0;
      let cardsLocked = 0;

      cardsAfter.forEach(card => {
        const spendPct = (card.spend / card.limit) * 100;
        const threshold = this.thresholdService.getThreshold(card.id);

        if (spendPct >= 100 && card.status === 'Active') {
          this.cardService.lockCard(card.id);
          cardsLocked++;
          this.alertService.triggerAlert(card.id, spendPct, card.limit, 'Locked');
          alertsTriggered++;
        } else if (threshold && spendPct >= threshold.thresholdPct) {
          const cardStatus = card.status;

          if (threshold.autoLock && cardStatus === 'Active') {
            this.cardService.lockCard(card.id);
            cardsLocked++;
            this.alertService.triggerAlert(card.id, spendPct, threshold.thresholdPct, 'Locked');
          } else {
            this.alertService.triggerAlert(card.id, spendPct, threshold.thresholdPct, cardStatus);
          }
          alertsTriggered++;
        }
      });

      this.spendSimulated.emit({ alerts: alertsTriggered, locked: cardsLocked });
      this.isSimulating = false;
    }, 800);
  }
}
