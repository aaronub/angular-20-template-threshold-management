import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Card } from '../models/card.model';

@Injectable({
  providedIn: 'root'
})
export class CardService {
  private mockCards: Card[] = [
    { id: '9821', driver: 'Alex J.', spend: 810, limit: 1000, status: 'Active' },
    { id: '5472', driver: 'Maria C.', spend: 420, limit: 1000, status: 'Active' },
    { id: '7739', driver: 'Chris D.', spend: 1020, limit: 1000, status: 'Locked' },
    { id: '4521', driver: 'Sam T.', spend: 650, limit: 1000, status: 'Active' },
    { id: '8834', driver: 'Jordan P.', spend: 300, limit: 1000, status: 'Active' },
  ];

  private cardsSubject = new BehaviorSubject<Card[]>(this.mockCards);
  public cards$: Observable<Card[]> = this.cardsSubject.asObservable();

  getCards(): Card[] {
    return this.mockCards;
  }

  getCardById(id: string): Card | undefined {
    return this.mockCards.find(card => card.id === id);
  }

  simulateSpend(): void {
    this.mockCards = this.mockCards.map(card => {
      if (card.status === 'Active') {
        const increase = Math.floor(Math.random() * (15 - 5 + 1)) + 5;
        const newSpend = Math.min(card.spend + (card.limit * increase / 100), card.limit * 1.5);
        return { ...card, spend: Math.round(newSpend) };
      }
      return card;
    });
    this.cardsSubject.next(this.mockCards);
  }

  lockCard(id: string): void {
    const cardIndex = this.mockCards.findIndex(card => card.id === id);
    if (cardIndex !== -1) {
      this.mockCards[cardIndex] = { ...this.mockCards[cardIndex], status: 'Locked' };
      this.cardsSubject.next(this.mockCards);
    }
  }

  unlockCard(id: string): void {
    const cardIndex = this.mockCards.findIndex(card => card.id === id);
    if (cardIndex !== -1) {
      this.mockCards[cardIndex] = { ...this.mockCards[cardIndex], status: 'Active' };
      this.cardsSubject.next(this.mockCards);
    }
  }

  updateCard(card: Card): void {
    const cardIndex = this.mockCards.findIndex(c => c.id === card.id);
    if (cardIndex !== -1) {
      this.mockCards[cardIndex] = card;
      this.cardsSubject.next(this.mockCards);
    }
  }
}
