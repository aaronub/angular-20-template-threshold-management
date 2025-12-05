export interface Card {
  id: string;
  driver: string;
  spend: number;
  limit: number;
  status: 'Active' | 'Locked';
}
