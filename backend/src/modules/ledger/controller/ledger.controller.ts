import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { LedgerService } from '@modules/ledger/service/ledger.service';
import { InternalTransferDto } from '@modules/ledger/dto/ledger.dto';

@Controller('ledger')
export class LedgerController {
  constructor(private readonly ledgerService: LedgerService) {}

  @Get('history')
  getHistory(@Query() _query: Record<string, unknown>) {
    return this.ledgerService.getHistory();
  }

  @Post('internal-transfer')
  internalTransfer(@Body() dto: InternalTransferDto) {
    return this.ledgerService.internalTransfer(dto);
  }
}

