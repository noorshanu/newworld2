import { Module } from '@nestjs/common';
import { LedgerController } from '@modules/ledger/controller/ledger.controller';
import { LedgerRepository } from '@modules/ledger/repository/ledger.repository';
import { LedgerService } from '@modules/ledger/service/ledger.service';

@Module({
  controllers: [LedgerController],
  providers: [LedgerRepository, LedgerService],
  exports: [LedgerService],
})
export class LedgerModule {}

