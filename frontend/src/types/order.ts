export type SterilizationStatus =
  | 'RECEIVED'
  | 'IN_STERILIZATION'
  | 'QUALITY_CHECK'
  | 'RELEASED'
  | 'REJECTED';

export interface SterilizationOrder {
  id: number;
  instrumentSet: string;
  hospitalArea: string;
  responsibleTechnician: string;
  method: string;
  status: SterilizationStatus;
  priority: number;
  receivedAt: string;
  dueAt: string | null;
  observations: string | null;
  createdAt: string;
  updatedAt: string;
}

export type OrderPayload = Omit<SterilizationOrder, 'id' | 'createdAt' | 'updatedAt'>;

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}
