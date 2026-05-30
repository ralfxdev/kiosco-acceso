export interface CheckInResponse {
  access: 'granted' | 'denied';
  message: string;
  member_name?: string;
}
