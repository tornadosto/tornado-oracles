import { BigNumberish, BytesLike } from 'ethers';
import { GasPriceKey, GetTxGasParamsRes } from '@tornado/gas-price-oracle/lib/services';
import { AvailableTokenSymbols } from '@tornado/tornado-config';
import { InstanceTokenSymbol } from './config';
export type HexadecimalStringifiedNumber = string;
export type LegacyGasPriceKey = GasPriceKey;
export type GasPriceParams = GetTxGasParamsRes;
export type LegacyGasPrices = {
    [gasPriceType in LegacyGasPriceKey]: number;
};
export type TxType = 'user_withdrawal' | 'relayer_withdrawal' | 'relayer_withdrawal_check_v4' | 'other';
export type TornadoFeeOracleV4Options = {
    minPriority?: number;
    withdrawalGasLimit?: number;
};
export interface TransactionData {
    to: string;
    from?: string;
    nonce?: number;
    gasLimit?: BigNumberish;
    gasPrice?: BigNumberish;
    data?: string;
    value: BigNumberish;
    chainId?: number;
    type?: number;
    maxFeePerGas?: BigNumberish;
    maxPriorityFeePerGas?: BigNumberish;
    estimatedGasLimit?: number;
    gasPriceOverride?: HexadecimalStringifiedNumber;
}
export interface ITornadoFeeOracle {
    getGasParams: (tx?: TransactionData, txType?: TxType, bumpGasLimitPercent?: number, bumpGasPricePercent?: number, speed?: LegacyGasPriceKey) => Promise<GetGasParamsRes>;
    getGas: (tx?: TransactionData, type?: TxType, bumpGasLimitPercent?: number, bumpGasPricePercent?: number, speed?: LegacyGasPriceKey) => Promise<HexadecimalStringifiedNumber>;
    getGasPriceParams: (speed?: LegacyGasPriceKey, bumpPercent?: number) => Promise<GasPriceParams>;
    getGasPrice: (speed?: LegacyGasPriceKey, bumpPercent?: number) => Promise<HexadecimalStringifiedNumber>;
    getGasLimit: (tx?: TransactionData, type?: TxType, bumpPercent?: number) => Promise<number>;
    fetchL1OptimismFee: (tx?: TransactionData) => Promise<HexadecimalStringifiedNumber>;
    calculateRefundInETH: (tokenSymbol: InstanceTokenSymbol) => Promise<HexadecimalStringifiedNumber>;
    calculateRefundInToken: (tokenPriceInEth: BigNumberish, tokenDecimals: HexadecimalStringifiedNumber | number, tokenSymbol: InstanceTokenSymbol) => Promise<HexadecimalStringifiedNumber>;
    calculateWithdrawalFeeViaRelayer: (type: TxType, tx: TransactionData, relayerFeePercent: number, currency: AvailableTokenSymbols, amount: HexadecimalStringifiedNumber | number, decimals: number, refundInEth: BigNumberish, tokenPriceInEth?: BigNumberish) => Promise<HexadecimalStringifiedNumber>;
}
export interface ITornadoPriceOracle {
    defaultPrices: TokenPrices;
    fetchPrices: (tokens?: Token[]) => Promise<TokenPrices>;
}
export type WithdrawalData = {
    contract: string;
    proof: BytesLike;
    args: [BytesLike, BytesLike, string, string, BigNumberish, BigNumberish];
};
export type TornadoPoolInstance = {
    currency: AvailableTokenSymbols;
    amount: number;
    decimals: number;
};
export type TokenSymbol = 'dai' | 'cdai' | 'usdc' | 'usdt' | 'wbtc' | 'torn';
export type Token = {
    tokenAddress: string;
    symbol: TokenSymbol;
    decimals: number;
};
export type TokenPrices = {
    [tokenSymbol in TokenSymbol]?: BigNumberish;
};
export type GetGasParamsRes = {
    gasLimit: number;
    gasPrice: HexadecimalStringifiedNumber;
    l1Fee: HexadecimalStringifiedNumber;
};
