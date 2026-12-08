import { TornadoFeeOracle } from './feeOracle';
import { GetGasParamsRes, ITornadoFeeOracle, LegacyGasPriceKey, LegacyGasPrices, TornadoFeeOracleV4Options, TransactionData, TxType } from './types';
export declare class TornadoFeeOracleV4 extends TornadoFeeOracle implements ITornadoFeeOracle {
    private withdrawalGasLimit?;
    constructor(chainId: number, rpcUrl: string, defaultGasPrices?: LegacyGasPrices, options?: TornadoFeeOracleV4Options);
    getGasParams(tx?: TransactionData, txType?: TxType, bumpGasLimitPercent?: number, bumpGasPricePercent?: number, speed?: LegacyGasPriceKey): Promise<GetGasParamsRes>;
    getGasLimit(tx?: TransactionData, type?: TxType, bumpPercent?: number): Promise<number>;
}
