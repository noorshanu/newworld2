import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '@common/auth/jwt-auth.guard';
import { WalletService } from '@modules/wallet/service/wallet.service';
import { CreateCustodialWalletDto, GetWalletBalanceDto } from '@modules/wallet/dto/wallet.dto';

type JwtUser = { userId: string; sid: string; jti: string };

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

  /** Exchange-style custodial deposit addresses (unique per user). */
  @Get('custodial')
  @UseGuards(JwtAuthGuard)
  async custodialOverview(@Req() req: Request & { user: JwtUser }) {
    const wallets = await this.walletService.listCustodial(req.user.userId);
    const treasury = this.walletService.getTreasuryPublic();
    return {
      wallets,
      treasury,
      explanation:
        'Your addresses are for deposits only. The platform treasury is where consolidated funds are settled—similar to an exchange hot wallet. Private keys stay encrypted on the server.',
    };
  }

  @Post('custodial')
  @UseGuards(JwtAuthGuard)
  async createCustodial(
    @Body() dto: CreateCustodialWalletDto,
    @Req() req: Request & { user: JwtUser },
  ) {
    const wallet = await this.walletService.createCustodial(req.user.userId, dto.chain);
    return {
      wallet,
      message:
        dto.chain === 'evm'
          ? 'Ethereum-compatible wallet created. Send only supported assets to this address.'
          : 'Solana wallet created. Send only SOL or supported SPL tokens to this address.',
    };
  }
}
