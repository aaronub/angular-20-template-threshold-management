export interface ThresholdConfig {
  cardId: string;
  thresholdPct: number;
  autoLock: boolean;
  notificationRecipients?: string[];
}
