import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Alert } from '../models/alert.model';

@Injectable({
  providedIn: 'root'
})
export class AlertService {
  private alerts: Alert[] = [];
  private alertsSubject = new BehaviorSubject<Alert[]>(this.alerts);
  public alerts$: Observable<Alert[]> = this.alertsSubject.asObservable();

  private activeAlertSubject = new BehaviorSubject<Alert | null>(null);
  public activeAlert$: Observable<Alert | null> = this.activeAlertSubject.asObservable();

  getAlerts(): Alert[] {
    return this.alerts.filter(a => !a.dismissed);
  }

  getAllAlerts(): Alert[] {
    return this.alerts;
  }

  triggerAlert(cardId: string, spendPct: number, thresholdPct: number, status: 'Active' | 'Locked'): void {
    const existingAlert = this.alerts.find(a => a.cardId === cardId && !a.dismissed);

    if (existingAlert) {
      existingAlert.spendPct = Math.round(spendPct);
      existingAlert.thresholdPct = thresholdPct;
      existingAlert.status = status;
      this.alertsSubject.next(this.alerts);
      if (status === 'Locked') {
        this.activeAlertSubject.next(existingAlert);
      }
    } else {
      const alert: Alert = {
        id: `${cardId}-${Date.now()}`,
        cardId,
        spendPct: Math.round(spendPct),
        thresholdPct,
        triggeredAt: new Date().toISOString(),
        status,
        dismissed: false
      };
      this.alerts.push(alert);
      this.alertsSubject.next(this.alerts);
      this.activeAlertSubject.next(alert);
    }
  }

  dismissAlert(alertId: string): void {
    const alert = this.alerts.find(a => a.id === alertId);
    if (alert) {
      alert.dismissed = true;
      this.alertsSubject.next(this.alerts);

      if (this.activeAlertSubject.value?.id === alertId) {
        this.activeAlertSubject.next(null);
      }
    }
  }

  clearAlert(alertId: string): void {
    this.alerts = this.alerts.filter(a => a.id !== alertId);
    this.alertsSubject.next(this.alerts);
  }

  clearAllAlerts(): void {
    this.alerts = [];
    this.alertsSubject.next(this.alerts);
    this.activeAlertSubject.next(null);
  }
}
