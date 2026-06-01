"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateGoldenFormula = void 0;
const library_1 = require("@prisma/client/runtime/library");
const calculateGoldenFormula = (basePackagePriceNum, consumablesAmountNum, team) => {
    // 1. Initialize exact Decimals
    const basePackagePrice = new library_1.Decimal(basePackagePriceNum);
    const consumablesAmount = new library_1.Decimal(consumablesAmountNum);
    // Total Bill = Base Price + Consumables
    const grossTotal = basePackagePrice.add(consumablesAmount);
    // 2. Hospital Fee (10% of Commissionable Base)
    const hospitalFee = basePackagePrice.mul(new library_1.Decimal('0.10'));
    // 3. Remaining Balance for Distribution
    const remainingBalance = basePackagePrice.sub(hospitalFee);
    let surgeonShare = new library_1.Decimal(0);
    let anesthesiaShare = new library_1.Decimal(0);
    let hospitalShareNet = remainingBalance;
    const teamShares = [];
    // 4. Exact Distribution
    if (team && team.length > 0) {
        let totalTeamCalculated = new library_1.Decimal(0);
        team.forEach(t => {
            var _a;
            const shareType = (_a = t.shareType) !== null && _a !== void 0 ? _a : 'PERCENT';
            let feeAmount;
            let storedPercentage;
            if (shareType === 'FIXED') {
                // Fixed EGP amount — use directly
                feeAmount = new library_1.Decimal(t.percentageShare); // field reused as EGP value
                // Back-calculate % for record-keeping (avoid div-by-zero)
                storedPercentage = remainingBalance.gt(0)
                    ? feeAmount.div(remainingBalance).mul(100)
                    : new library_1.Decimal(0);
            }
            else {
                // Percentage of remaining balance
                const sharePercent = new library_1.Decimal(t.percentageShare).div(new library_1.Decimal(100));
                feeAmount = remainingBalance.mul(sharePercent);
                storedPercentage = new library_1.Decimal(t.percentageShare);
            }
            teamShares.push({
                role: t.role,
                doctorId: t.doctorId,
                percentageShare: storedPercentage,
                feeAmount
            });
            totalTeamCalculated = totalTeamCalculated.add(feeAmount);
            // For legacy fields summary
            if (t.role === 'PRIMARY_SURGEON')
                surgeonShare = surgeonShare.add(feeAmount);
            if (t.role === 'ANESTHESIOLOGIST')
                anesthesiaShare = anesthesiaShare.add(feeAmount);
        });
        hospitalShareNet = remainingBalance.sub(totalTeamCalculated);
    }
    else {
        // Fallback exact formula if no dynamic team provided
        surgeonShare = remainingBalance.mul(new library_1.Decimal('0.40'));
        anesthesiaShare = remainingBalance.mul(new library_1.Decimal('0.10'));
        hospitalShareNet = remainingBalance.sub(surgeonShare).sub(anesthesiaShare); // Usually 50%
    }
    return {
        basePackagePrice,
        consumablesAmount,
        grossTotal,
        hospitalFee,
        remainingBalance,
        surgeonShare,
        anesthesiaShare,
        hospitalShareNet,
        teamShares
    };
};
exports.calculateGoldenFormula = calculateGoldenFormula;
