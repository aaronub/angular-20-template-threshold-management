export interface Alert {
  id: string;
  cardId: string;
  spendPct: number;
  thresholdPct: number;
  triggeredAt: string;
  status: 'Active' | 'Locked';
  dismissed: boolean;
}
