"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TornadoFeeOracle = void 0;
var ethers_1 = require("ethers");
var utils_1 = require("ethers/lib/utils");
var config_1 = require("./config");
var utils_2 = require("./utils");
var factories_1 = require("./contracts/factories");
var TornadoFeeOracle = /** @class */ (function () {
    function TornadoFeeOracle(chainId, rpcUrl, oracle) {
        this.chainId = chainId;
        this.oracle = oracle;
        this.provider = new ethers_1.ethers.providers.JsonRpcProvider(rpcUrl);
    }
    /**
     * Because Optimism transaction published on Mainnet, for each OP transaction we need to calculate L1 security fee:
     * https://community.optimism.io/docs/developers/build/transaction-fees/#priority-fee
     * @param {TransactionData} tx Transaction data to estimate L1 additional fee
     * @returns {Promise<HexadecimalStringifiedNumber>} Fee in WEI (MATIC), '0' if chain is not Optimism
     */
    TornadoFeeOracle.prototype.fetchL1OptimismFee = function (tx) {
        return __awaiter(this, void 0, void 0, function () {
            var optimismL1FeeOracle, l1Fee;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.chainId != config_1.ChainId.OPTIMISM)
                            return [2 /*return*/, ethers_1.BigNumber.from(0).toHexString()];
                        optimismL1FeeOracle = (0, factories_1.getOptimismL1FeeOracle)(this.provider);
                        return [4 /*yield*/, optimismL1FeeOracle.getL1Fee((0, utils_2.serializeTx)(tx))];
                    case 1:
                        l1Fee = _a.sent();
                        return [2 /*return*/, l1Fee.toHexString()];
                }
            });
        });
    };
    /**
     * Estimate gas price, gas limit and l1Fee for sidechain (if exists)
     * @param {TransactionData} [tx] Transaction data in web3 / ethers format
     * @param {TxType} [txType=other] Tornado transaction type: withdrawal by user, withdrawal by relayer or 'other'
     * @param {number} [bumpGasLimitPercent] Gas limit bump percent to prioritize transaction (recenlty used)
     * @param {number} [bumpGasPricePercent] Gas price bump percent to prioritize transaction (rarely used)
     * @param {LegacyGasPriceKey} [speed] Preferred transaction speed, if uses legacy gas (before EIP-1559)
     * @returns {Promise<GetGasParamsRes>} Object with fields 'gasPrice', 'gasLimit' and 'l1Fee'
     */
    TornadoFeeOracle.prototype.getGasParams = function (tx_1) {
        return __awaiter(this, arguments, void 0, function (tx, txType, bumpGasLimitPercent, bumpGasPricePercent, speed) {
            var _a, gasPrice, gasLimit, l1Fee;
            if (txType === void 0) { txType = 'other'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.getGasPrice(speed, bumpGasPricePercent),
                            this.getGasLimit(tx, txType, bumpGasLimitPercent),
                            this.fetchL1OptimismFee(tx),
                        ])];
                    case 1:
                        _a = _b.sent(), gasPrice = _a[0], gasLimit = _a[1], l1Fee = _a[2];
                        return [2 /*return*/, { gasLimit: gasLimit, gasPrice: gasPrice, l1Fee: l1Fee }];
                }
            });
        });
    };
    /**
     * Estimates next block gas for signed, unsigned or incomplete Tornado transaction
     * @param {TransactionData} [tx] Transaction data in web3 / ethers format
     * @param {TxType} [txType=other] Tornado transaction type: withdrawal by user, withdrawal by relayer or 'other'
     * @param {number} [bumpGasLimitPercent] Gas limit bump percent to prioritize transaction (recenlty used)
     * @param {number} [bumpGasPricePercent] Gas price bump percent to prioritize transaction (rarely used)
     * @param {LegacyGasPriceKey} [speed] Preferred transaction speed, if uses legacy gas (before EIP-1559)
     * @returns {Promise<HexadecimalStringifiedNumber>} Gas value in WEI (hex-format)
     */
    TornadoFeeOracle.prototype.getGas = function (tx_1) {
        return __awaiter(this, arguments, void 0, function (tx, txType, bumpGasLimitPercent, bumpGasPricePercent, speed) {
            var _a, gasPrice, gasLimit, l1Fee, gas;
            if (txType === void 0) { txType = 'other'; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.getGasParams(tx, txType, bumpGasLimitPercent, bumpGasPricePercent, speed)];
                    case 1:
                        _a = _b.sent(), gasPrice = _a.gasPrice, gasLimit = _a.gasLimit, l1Fee = _a.l1Fee;
                        gas = ethers_1.BigNumber.from(gasPrice).mul(gasLimit).add(l1Fee);
                        return [2 /*return*/, gas.toHexString()];
                }
            });
        });
    };
    /**
     * Estimate next block gas price
     * @param {LegacyGasPriceKey} [speed] Preferred transaction speed, if uses legacy gas (before EIP-1559)
     * @param {number} [bumpPercent=0] Gas bump percent to prioritize transaction
     * @returns {Promise<GasPriceParams>} Estimated gas price info in WEI (hexed) - legacy object with gasPrice property or
     * EIP-1559 object with maxFeePerGas and maxPriorityFeePerGas properties
     */
    TornadoFeeOracle.prototype.getGasPriceParams = function (speed_1) {
        return __awaiter(this, arguments, void 0, function (speed, bumpPercent) {
            var e_1;
            if (bumpPercent === void 0) { bumpPercent = 0; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Use instant for BSC, because on this chain "fast" and "instant" differs more than third and "fast" transaction can take hours
                        if (!speed)
                            speed = this.chainId === config_1.ChainId.BSC ? 'instant' : 'fast';
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.oracle.getTxGasParams({ legacySpeed: speed, bumpPercent: bumpPercent })];
                    case 2: return [2 /*return*/, _a.sent()];
                    case 3:
                        e_1 = _a.sent();
                        return [2 /*return*/, { gasPrice: (0, utils_2.bump)((0, utils_2.fromGweiToWeiHex)(config_1.defaultGasPrices[this.chainId][speed]), bumpPercent).toHexString() }];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Estimate next block gas price
     * @param {LegacyGasPriceKey} speed Preferred transaction speed, if uses legacy gas (before EIP-1559)
     * @param {number} bumpPercent Gas bump percent to prioritize transaction
     * @returns {Promise<HexadecimalStringifiedNumber>} Gas price in WEI (hex string)
     */
    TornadoFeeOracle.prototype.getGasPrice = function (speed, bumpPercent) {
        return __awaiter(this, void 0, void 0, function () {
            var gasPriceParams;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getGasPriceParams(speed, bumpPercent)];
                    case 1:
                        gasPriceParams = _a.sent();
                        return [2 /*return*/, (0, utils_2.calculateGasPriceInWei)(gasPriceParams).toHexString()];
                }
            });
        });
    };
    /**
     * If user withdraw non-native tokens on ETH or Goerli, we need to calculate refund value:
     * if the withdrawal is successful, this amount will be returned to the user after the transfer to the relayer,
     * and if the relayer pays a commission and the transfer of tokens fails, this commission will remain to the relayer.
     *
     * Refund needed that recipient can use tokens after withdrawal (covers gas fee for send/swap)
     * @param {InstanceTokenSymbol} tokenSymbol Withdrawal token (currency) symbol - for example, 'dai'
     * @returns {Promise<HexadecimalStringifiedNumber>} Refund amount in WEI (in hex format)
     */
    TornadoFeeOracle.prototype.calculateRefundInETH = function (tokenSymbol) {
        return __awaiter(this, void 0, void 0, function () {
            var gasPrice, gasLimit;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getGasPrice()];
                    case 1:
                        gasPrice = _a.sent();
                        gasLimit = config_1.defaultInstanceTokensGasLimit[tokenSymbol];
                        return [2 /*return*/, ethers_1.BigNumber.from(gasPrice).mul(gasLimit).mul(2).toHexString()];
                }
            });
        });
    };
    /**
     * Get refund amount on ETH or Goerli in non-native token
     * @param {BigNumberish} tokenPriceInEth Token price in WEI in native currency
     * @param {HexadecimalStringifiedNumber | number} tokenDecimals Token (currency) decimals
     * @param {InstanceTokenSymbol} tokenSymbol Withdrawal token (currency) symbol - for example, 'dai'
     * @returns {Promise<HexadecimalStringifiedNumber>} Refund amount in WEI in selected token (hexed number)
     */
    TornadoFeeOracle.prototype.calculateRefundInToken = function (tokenPriceInEth, tokenDecimals, tokenSymbol) {
        return __awaiter(this, void 0, void 0, function () {
            var refundInEth;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.calculateRefundInETH(tokenSymbol)];
                    case 1:
                        refundInEth = _a.sent();
                        return [2 /*return*/, (0, utils_2.convertETHToToken)(refundInEth, tokenDecimals, tokenPriceInEth).toHexString()];
                }
            });
        });
    };
    /**
     * Estimates fee for withdrawal via relayer depending on type: gas bump percent is bigger, if it calculates by user,
     * so that the real commission from the relayer side is a little less,
     * in order to the relayer can send a transaction without fear that he will go into the red
     * @param {TxType} type Tornado transaction type: withdrawal costs calculation from user side or from relayer side
     * @param {TransactionData} tx Transaction data (object in web3 / ethers format)
     * @param {number} relayerFeePercent Relayer fee percent from the transaction amount (for example, 0.15 for BNB or 0.4 for ETH Mainnet)
     * @param {AvailableTokenSymbols | Uppercase<AvailableTokenSymbols>} currency Currency symbol
     * @param {number | HexadecimalStringifiedNumber } amount Withdrawal amount in selected currency
     * @param {number | HexadecimalStringifiedNumber } decimals Token (currency) decimals
     * @param {BigNumberish} [refundInEth=0] Refund in ETH, if withdrawed other tokens on Mainnet (not ETH)
     * @param {BigNumberish} [tokenPriceInEth] If withdrawing other token on Mainnet or Goerli, need to provide token price in ETH (in WEI)
     * @returns {Promise<HexadecimalStringifiedNumber>} Fee in WEI (hexed string)
     */
    TornadoFeeOracle.prototype.calculateWithdrawalFeeViaRelayer = function (type_1, tx_1, relayerFeePercent_1, currency_1, amount_1, decimals_1) {
        return __awaiter(this, arguments, void 0, function (type, tx, relayerFeePercent, currency, amount, decimals, refundInEth, tokenPriceInEth) {
            var gasCosts, _a, _b, relayerFee, feeInEth;
            if (refundInEth === void 0) { refundInEth = 0; }
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _b = (_a = ethers_1.BigNumber).from;
                        return [4 /*yield*/, this.getGas(tx, type)];
                    case 1:
                        gasCosts = _b.apply(_a, [_c.sent()]);
                        relayerFee = (0, utils_1.parseUnits)(amount.toString(), decimals)
                            .mul("".concat(Math.floor(relayerFeePercent * 1e10)))
                            .div("".concat(100 * 1e10));
                        if ((this.chainId === config_1.ChainId.MAINNET || this.chainId === config_1.ChainId.GOERLI) && currency.toLowerCase() != 'eth') {
                            if (!tokenPriceInEth) {
                                console.error('Token price is required argument, if not native chain token is withdrawed');
                                return [2 /*return*/, '0'];
                            }
                            feeInEth = gasCosts.add(refundInEth);
                            return [2 /*return*/, (0, utils_2.convertETHToToken)(feeInEth, decimals, tokenPriceInEth).add(relayerFee).toHexString()];
                        }
                        return [2 /*return*/, gasCosts.add(relayerFee).toHexString()];
                }
            });
        });
    };
    return TornadoFeeOracle;
}());
exports.TornadoFeeOracle = TornadoFeeOracle;
//# sourceMappingURL=feeOracle.js.map