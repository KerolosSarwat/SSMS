import { Decimal } from '@prisma/client/runtime/library';

export interface SurgeryTeamMemberResult {
    role: string;
    doctorId: number;
    percentageShare: Decimal;
    feeAmount: Decimal;
}

export interface GoldenFormulaResult {
    basePackagePrice: Decimal;
    consumablesAmount: Decimal;
    grossTotal: Decimal;
    hospitalFee: Decimal;
    remainingBalance: Decimal;
    surgeonShare: Decimal;
    anesthesiaShare: Decimal;
    hospitalShareNet: Decimal;
    teamShares: SurgeryTeamMemberResult[];
}

export const calculateGoldenFormula = (
    basePackagePriceNum: number,
    consumablesAmountNum: number,
    team: Array<{ role: string; doctorId: number; percentageShare: number; shareType?: 'PERCENT' | 'FIXED' }>
): GoldenFormulaResult => {
    // 1. Initialize exact Decimals
    const basePackagePrice = new Decimal(basePackagePriceNum);
    const consumablesAmount = new Decimal(consumablesAmountNum);
    
    // Total Bill = Base Price + Consumables
    const grossTotal = basePackagePrice.add(consumablesAmount);

    // 2. Hospital Fee (10% of Commissionable Base)
    const hospitalFee = basePackagePrice.mul(new Decimal('0.10'));
    
    // 3. Remaining Balance for Distribution
    const remainingBalance = basePackagePrice.sub(hospitalFee);

    let surgeonShare = new Decimal(0);
    let anesthesiaShare = new Decimal(0);
    let hospitalShareNet = remainingBalance;
    const teamShares: SurgeryTeamMemberResult[] = [];

    // 4. Exact Distribution
    if (team && team.length > 0) {
        let totalTeamCalculated = new Decimal(0);

        team.forEach(t => {
            const shareType = t.shareType ?? 'PERCENT';
            let feeAmount: Decimal;
            let storedPercentage: Decimal;

            if (shareType === 'FIXED') {
                // Fixed EGP amount — use directly
                feeAmount = new Decimal(t.percentageShare); // field reused as EGP value
                // Back-calculate % for record-keeping (avoid div-by-zero)
                storedPercentage = remainingBalance.gt(0)
                    ? feeAmount.div(remainingBalance).mul(100)
                    : new Decimal(0);
            } else {
                // Percentage of remaining balance
                const sharePercent = new Decimal(t.percentageShare).div(new Decimal(100));
                feeAmount = remainingBalance.mul(sharePercent);
                storedPercentage = new Decimal(t.percentageShare);
            }

            teamShares.push({
                role: t.role,
                doctorId: t.doctorId,
                percentageShare: storedPercentage,
                feeAmount
            });

            totalTeamCalculated = totalTeamCalculated.add(feeAmount);
            
            // For legacy fields summary
            if (t.role === 'PRIMARY_SURGEON') surgeonShare = surgeonShare.add(feeAmount);
            if (t.role === 'ANESTHESIOLOGIST') anesthesiaShare = anesthesiaShare.add(feeAmount);
        });

        hospitalShareNet = remainingBalance.sub(totalTeamCalculated);
    } else {
        // Fallback exact formula if no dynamic team provided
        surgeonShare = remainingBalance.mul(new Decimal('0.40'));
        anesthesiaShare = remainingBalance.mul(new Decimal('0.10'));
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
