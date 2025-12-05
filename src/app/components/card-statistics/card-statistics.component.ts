import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CardModule } from 'primeng/card';
import { CardService } from '../../services/card.service';
import { ThresholdService } from '../../services/threshold.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-card-statistics',
  standalone: true,
  imports: [CommonModule, CardModule],
  templateUrl: './card-statistics.component.html'
})
export class CardStatisticsComponent implements OnInit, OnDestroy {
  totalCards = 0;
  cardsAtRisk = 0;
  lockedCards = 0;
  private cardSubscription?: Subscription;
  private thresholdSubscription?: Subscription;

  constructor(
    private cardService: CardService,
    private thresholdService: ThresholdService
  ) {}

  ngOnInit() {
    this.cardSubscription = this.cardService.cards$.subscribe(() => {
      this.updateStats();
    });

    this.thresholdSubscription = this.thresholdService.thresholds$.subscribe(() => {
      this.updateStats();
    });
  }

  ngOnDestroy() {
    this.cardSubscription?.unsubscribe();
    this.thresholdSubscription?.unsubscribe();
  }

  private updateStats() {
    const cards = this.cardService.getCards();
    this.totalCards = cards.length;
    this.lockedCards = cards.filter(c => c.status === 'Locked').length;

    this.cardsAtRisk = cards.filter(card => {
      if (card.status === 'Locked') return false;
      const threshold = this.thresholdService.getThreshold(card.id);
      if (!threshold) return false;
      const spendPct = (card.spend / card.limit) * 100;
      return spendPct >= threshold.thresholdPct;
    }).length;
  }
}
