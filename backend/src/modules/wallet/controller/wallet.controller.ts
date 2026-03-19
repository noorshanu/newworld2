import { Controller, Get, Query } from '@nestjs/common';
import { WalletService } from '@modules/wallet/service/wallet.service';
import { GetWalletBalanceDto } from '@modules/wallet/dto/wallet.dto';

@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get('balance')
  getBalance(@Query() _query: GetWalletBalanceDto) {
    return this.walletService.getBalance();
  }

  @Get('assets')
  getAssets() {
    return this.walletService.getAssets();
  }
}

