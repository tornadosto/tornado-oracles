import { defaultWithdrawalGasLimit } from './config';
import { TornadoFeeOracle } from './feeOracle';
import {
  GetGasParamsRes,
  ITornadoFeeOracle,
  LegacyGasPriceKey,
  LegacyGasPrices,
  TornadoFeeOracleV4Options,
  TransactionData,
  TxType,
} from './types';
import { GasPriceOracle } from '@tornado/gas-price-oracle';
import { bump } from './utils';

export class TornadoFeeOracleV4 extends TornadoFeeOracle implements ITornadoFeeOracle {
  private withdrawalGasLimit?: number;

  public constructor(
    chainId: number,
    rpcUrl: string,
    defaultGasPrices?: LegacyGasPrices,
    options?: TornadoFeeOracleV4Options,
  ) {
    const oracleConfig = {
      chainId,
      defaultRpc: rpcUrl,
      defaultFallbackGasPrices: defaultGasPrices,
      ...(options?.minPriority !== undefined ? { minPriority: options.minPriority } : {}),
    };
    const gasPriceOracle = new GasPriceOracle(oracleConfig);

    super(chainId, rpcUrl, gasPriceOracle);
    this.withdrawalGasLimit = options?.withdrawalGasLimit;
  }

  async getGasParams(
    tx?: TransactionData,
    txType: TxType = 'other',
    bumpGasLimitPercent?: number,
    bumpGasPricePercent?: number,
    speed?: LegacyGasPriceKey,
  ): Promise<GetGasParamsRes> {
    if (txType === 'relayer_withdrawal_check_v4' && tx?.gasPriceOverride) {
      const [gasLimit, l1Fee] = await Promise.all([
        this.getGasLimit(tx, txType, bumpGasLimitPercent),
        this.fetchL1OptimismFee(tx),
      ]);
      return { gasPrice: tx.gasPriceOverride, gasLimit, l1Fee };
    }

    return super.getGasParams(tx, txType, bumpGasLimitPercent, bumpGasPricePercent, speed);
  }

  async getGasLimit(tx?: TransactionData, type: TxType = 'other', bumpPercent: number = 0): Promise<number> {
    const baseWithdrawalGasLimit = this.withdrawalGasLimit ?? defaultWithdrawalGasLimit[this.chainId];

    if (type === 'user_withdrawal') return bump(baseWithdrawalGasLimit, bumpPercent).toNumber();

    // Need to bump relayer gas limit for transaction, because predefined gas limit to small to be 100% sure that transaction will be sent
    // This leads to fact that relayer often pays extra for gas from his own funds, however, this was designed by previous developers
    if (type === 'relayer_withdrawal') return bump(baseWithdrawalGasLimit, bumpPercent || 25).toNumber();
    // For compatibility reasons, when wee check user-provided fee for V4 withdrawal transaction, we need dump gas limit
    // for about 20 percent,so that the transaction will be sent, even if it results in some loss for the relayer
    if (type === 'relayer_withdrawal_check_v4') {
      const checkBaseGasLimit =
        tx &&
        typeof tx.estimatedGasLimit === 'number' &&
        Number.isFinite(tx.estimatedGasLimit) &&
        tx.estimatedGasLimit > baseWithdrawalGasLimit
          ? tx.estimatedGasLimit
          : baseWithdrawalGasLimit;
      return bump(checkBaseGasLimit, -25).toNumber();
    }
    if (!tx || Object.keys(tx).length === 0) return bump(21_000, bumpPercent).toNumber();

    return bump(await this.provider.estimateGas(tx), bumpPercent).toNumber();
  }
}
