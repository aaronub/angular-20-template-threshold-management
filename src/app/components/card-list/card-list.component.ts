import { Component, OnInit, OnDestroy, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';
import { TooltipModule } from 'primeng/tooltip';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { CardService } from '../../services/card.service';
import { ThresholdService } from '../../services/threshold.service';
import { Card } from '../../models/card.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-card-list',
  standalone: true,
  imports: [CommonModule, TableModule, ButtonModule, TagModule, ProgressBarModule, CardModule, TooltipModule, InputTextModule, IconFieldModule, InputIconModule],
  templateUrl: './card-list.component.html'
})
export class CardListComponent implements OnInit, OnDestroy {
  cardSelected = output<string>();
  cards: Card[] = [];
  private subscription?: Subscription;

  constructor(
    private cardService: CardService,
    private thresholdService: ThresholdService
  ) {}

  ngOnInit() {
    this.subscription = this.cardService.cards$.subscribe(cards => {
      this.cards = cards;
    });
  }

  ngOnDestroy() {
    this.subscription?.unsubscribe();
  }

  getSpendPercentage(card: Card): number {
    return Math.round((card.spend / card.limit) * 100);
  }

  getStatusSeverity(status: string): 'success' | 'danger' {
    return status === 'Locked' ? 'danger' : 'success';
  }

  getProgressBarSeverity(percentage: number): 'success' | 'warn' | 'danger' | undefined {
    if (percentage >= 90) return 'danger';
    if (percentage >= 70) return 'warn';
    return 'success';
  }

  hasThreshold(cardId: string): boolean {
    return this.thresholdService.getThreshold(cardId) !== undefined;
  }

  getThresholdInfo(cardId: string): string {
    const threshold = this.thresholdService.getThreshold(cardId);
    if (!threshold) return 'No threshold set';
    return `${threshold.thresholdPct}% ${threshold.autoLock ? '(Auto-lock)' : ''}`;
  }

  unlockCard(cardId: string) {
    this.cardService.unlockCard(cardId);
  }

  lockCard(cardId: string) {
    this.cardService.lockCard(cardId);
  }

  editThreshold(cardId: string) {
    this.cardSelected.emit(cardId);
  }

  onRowClick(cardId: string) {
    this.cardSelected.emit(cardId);
  }

  onGlobalFilter(table: any, event: Event) {
    table.filterGlobal((event.target as HTMLInputElement).value, 'contains');
  }

  isCardAtRisk(card: Card): boolean {
    const threshold = this.thresholdService.getThreshold(card.id);
    if (!threshold || card.status === 'Locked') return false;
    const spendPct = (card.spend / card.limit) * 100;
    return spendPct >= threshold.thresholdPct;
  }
}
