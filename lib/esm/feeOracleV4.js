var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
import { defaultWithdrawalGasLimit } from './config';
import { TornadoFeeOracle } from './feeOracle';
import { GasPriceOracle } from '@tornado/gas-price-oracle';
import { bump } from './utils';
export class TornadoFeeOracleV4 extends TornadoFeeOracle {
    constructor(chainId, rpcUrl, defaultGasPrices, options) {
        const oracleConfig = Object.assign({ chainId, defaultRpc: rpcUrl, defaultFallbackGasPrices: defaultGasPrices }, ((options === null || options === void 0 ? void 0 : options.minPriority) !== undefined ? { minPriority: options.minPriority } : {}));
        const gasPriceOracle = new GasPriceOracle(oracleConfig);
        super(chainId, rpcUrl, gasPriceOracle);
        this.withdrawalGasLimit = options === null || options === void 0 ? void 0 : options.withdrawalGasLimit;
    }
    getGasParams(tx_1) {
        const _super = Object.create(null, {
            getGasParams: { get: () => super.getGasParams }
        });
        return __awaiter(this, arguments, void 0, function* (tx, txType = 'other', bumpGasLimitPercent, bumpGasPricePercent, speed) {
            if (txType === 'relayer_withdrawal_check_v4' && (tx === null || tx === void 0 ? void 0 : tx.gasPriceOverride)) {
                const [gasLimit, l1Fee] = yield Promise.all([
                    this.getGasLimit(tx, txType, bumpGasLimitPercent),
                    this.fetchL1OptimismFee(tx),
                ]);
                return { gasPrice: tx.gasPriceOverride, gasLimit, l1Fee };
            }
            return _super.getGasParams.call(this, tx, txType, bumpGasLimitPercent, bumpGasPricePercent, speed);
        });
    }
    getGasLimit(tx_1) {
        return __awaiter(this, arguments, void 0, function* (tx, type = 'other', bumpPercent = 0) {
            var _a;
            const baseWithdrawalGasLimit = (_a = this.withdrawalGasLimit) !== null && _a !== void 0 ? _a : defaultWithdrawalGasLimit[this.chainId];
            if (type === 'user_withdrawal')
                return bump(baseWithdrawalGasLimit, bumpPercent).toNumber();
            // Need to bump relayer gas limit for transaction, because predefined gas limit to small to be 100% sure that transaction will be sent
            // This leads to fact that relayer often pays extra for gas from his own funds, however, this was designed by previous developers
            if (type === 'relayer_withdrawal')
                return bump(baseWithdrawalGasLimit, bumpPercent || 25).toNumber();
            // For compatibility reasons, when wee check user-provided fee for V4 withdrawal transaction, we need dump gas limit
            // for about 20 percent,so that the transaction will be sent, even if it results in some loss for the relayer
            if (type === 'relayer_withdrawal_check_v4') {
                const checkBaseGasLimit = tx &&
                    typeof tx.estimatedGasLimit === 'number' &&
                    Number.isFinite(tx.estimatedGasLimit) &&
                    tx.estimatedGasLimit > baseWithdrawalGasLimit
                    ? tx.estimatedGasLimit
                    : baseWithdrawalGasLimit;
                return bump(checkBaseGasLimit, -25).toNumber();
            }
            if (!tx || Object.keys(tx).length === 0)
                return bump(21000, bumpPercent).toNumber();
            return bump(yield this.provider.estimateGas(tx), bumpPercent).toNumber();
        });
    }
}
//# sourceMappingURL=feeOracleV4.js.map