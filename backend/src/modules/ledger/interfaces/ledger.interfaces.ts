export type LedgerType =
  | 'DEPOSIT'
  | 'WITHDRAWAL'
  | 'TRANSFER_IN'
  | 'TRANSFER_OUT'
  | 'ADMIN_ADJUSTMENT';

export interface LedgerHistoryItem {
  id: string;
  type: LedgerType;
  amount: string;
  referenceId?: string;
  createdAt: string;
}

