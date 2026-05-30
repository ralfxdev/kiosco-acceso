export interface Member {
  id: number;
  name: string;
  access_code: string;
  status: 'active' | 'inactive';
}
