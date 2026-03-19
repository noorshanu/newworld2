import { Injectable, NotImplementedException } from '@nestjs/common';
import { LedgerHistoryItem } from '@modules/ledger/interfaces/ledger.interfaces';
import { InternalTransferDto } from '@modules/ledger/dto/ledger.dto';

@Injectable()
export class LedgerService {
  async getHistory(): Promise<LedgerHistoryItem[]> {
    throw new NotImplementedException('Ledger module not implemented yet');
  }

  async internalTransfer(_dto: InternalTransferDto): Promise<{ message: string }> {
    throw new NotImplementedException('Ledger internal transfer not implemented yet');
  }
}

