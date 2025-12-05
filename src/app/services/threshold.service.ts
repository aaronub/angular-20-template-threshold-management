import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { ThresholdConfig } from '../models/threshold.model';
import { CardService } from './card.service';
import { AlertService } from './alert.service';

@Injectable({
  providedIn: 'root'
})
export class ThresholdService {
  private cardService = inject(CardService);
  private alertService = inject(AlertService);
  private thresholds: ThresholdConfig[] = [
    { cardId: '9821', thresholdPct: 80, autoLock: false, notificationRecipients: ['admin@wex.com'] },
    { cardId: '5472', thresholdPct: 90, autoLock: false, notificationRecipients: ['admin@wex.com'] },
    { cardId: '4521', thresholdPct: 70, autoLock: false, notificationRecipients: ['admin@wex.com'] },
  ];

  private thresholdsSubject = new BehaviorSubject<ThresholdConfig[]>(this.thresholds);
  public thresholds$: Observable<ThresholdConfig[]> = this.thresholdsSubject.asObservable();

  getThresholds(): ThresholdConfig[] {
    return this.thresholds;
  }

  getThreshold(cardId: string): ThresholdConfig | undefined {
    return this.thresholds.find(t => t.cardId === cardId);
  }

  saveThreshold(config: ThresholdConfig): void {
    const existingIndex = this.thresholds.findIndex(t => t.cardId === config.cardId);
    if (existingIndex !== -1) {
      this.thresholds[existingIndex] = config;
    } else {
      this.thresholds.push(config);
    }
    this.thresholdsSubject.next(this.thresholds);

    const card = this.cardService.getCardById(config.cardId);
    if (card && card.status === 'Active') {
      const spendPct = (card.spend / card.limit) * 100;
      if (config.autoLock && spendPct >= config.thresholdPct) {
        this.cardService.lockCard(config.cardId);
        this.alertService.triggerAlert(config.cardId, spendPct, config.thresholdPct, 'Locked');
      }
    }
  }

  checkThreshold(cardId: string, spendPct: number): boolean {
    const threshold = this.getThreshold(cardId);
    if (!threshold) return false;
    return spendPct >= threshold.thresholdPct;
  }

  deleteThreshold(cardId: string): void {
    this.thresholds = this.thresholds.filter(t => t.cardId !== cardId);
    this.thresholdsSubject.next(this.thresholds);
  }
}
