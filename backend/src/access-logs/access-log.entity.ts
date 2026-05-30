export interface AccessLog {
  id: number;
  member_id: number | null;
  timestamp: Date;
  result: 'granted' | 'denied';
}
